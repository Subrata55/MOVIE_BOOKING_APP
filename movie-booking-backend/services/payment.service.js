const mongoose = require('mongoose');
const Payment = require('../models/payment.model');
const Booking = require('../models/booking.model');
const Show = require('../models/show.model');
const User = require('../models/user.model');
const { STATUS, BOOKING_STATUS, PAYMENT_STATUS, USER_ROLE } = require('../utils/constants');
const logger = require('../utils/logger');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY || 'sk_test_mock_123');
const { sendEmailAsync } = require('./queue.service');

const createPayment = async (data) => {
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
        const booking = await Booking.findById(data.bookingId).session(session);

        // Fixed: null check BEFORE accessing properties
        if (!booking) {
            throw { err: 'No booking found', code: STATUS.NOT_FOUND };
        }

        if (booking.status == BOOKING_STATUS.successfull) {
            throw { err: 'Booking already done, cannot make a new payment against it', code: STATUS.FORBIDDEN };
        }

        let bookingTime = booking.createdAt;
        let currentTime = Date.now();
        let minutes = Math.floor(((currentTime - bookingTime) / 1000) / 60);

        if (minutes > 5) {
            booking.status = BOOKING_STATUS.expired;
            await booking.save({ session });
            await session.commitTransaction();
            logger.warn(`Booking ${data.bookingId} expired after ${minutes} minutes`);
            return booking;
        }

        const [payment] = await Payment.create([{
            booking: data.bookingId,
            amount: data.amount
        }], { session });

        if (payment.amount != booking.totalCost) {
            payment.status = PAYMENT_STATUS.failed;
        }

        if (payment.status == PAYMENT_STATUS.failed) {
            booking.status = BOOKING_STATUS.cancelled;
            await booking.save({ session });
            await payment.save({ session });
            await session.commitTransaction();
            logger.warn(`Payment failed for booking ${data.bookingId}: amount mismatch`);
            return booking;
        }

        // Success path
        payment.status = PAYMENT_STATUS.success;
        booking.status = BOOKING_STATUS.successfull;

        const show = await Show.findOne({
            movieId: booking.movieId,
            theatreId: booking.theatreId
        }).session(session);

        if (show) {
            show.noOfSeats -= booking.noOfSeats;

            if (show.seatConfiguration) {
                try {
                    const showSeatConfig = JSON.parse(show.seatConfiguration.replaceAll("'", '"'));
                    const bookedSeats = JSON.parse(booking.seat.replaceAll("'", '"'));
                    const bookedSeatsMap = {};
                    bookedSeats.forEach((seats) => {
                        if (!bookedSeatsMap[seats.rowNumber]) {
                            bookedSeatsMap[seats.rowNumber] = new Set();
                        }
                        bookedSeatsMap[seats.rowNumber].add(seats.seatNumber);
                    });
                    showSeatConfig.rows.forEach((row) => {
                        if (bookedSeatsMap[row.number]) {
                            row.seats = row.seats.map((seat) => {
                                if (bookedSeatsMap[row.number].has(seat.number)) {
                                    seat.status = 2;
                                }
                                return seat;
                            });
                        }
                    });
                    show.seatConfiguration = JSON.stringify(showSeatConfig).replaceAll('"', "'");
                } catch (seatError) {
                    logger.error('Error processing seat configuration', seatError);
                }
            }

            await show.save({ session });
        }

        await booking.save({ session });
        await payment.save({ session });
        await session.commitTransaction();

        logger.info(`Payment successful for booking ${data.bookingId}`);
        return booking;
    } catch (error) {
        await session.abortTransaction();
        logger.error('Payment processing error', error);
        throw error;
    } finally {
        session.endSession();
    }
};

const getPaymentById = async (id) => {
    try {
        const response = await Payment.findById(id).populate('booking');
        if (!response) {
            throw { err: 'No payment record found', code: STATUS.NOT_FOUND };
        }
        return response;
    } catch (error) {
        logger.error('Error fetching payment', error);
        throw error;
    }
};

const getAllPayments = async (userId) => {
    try {
        const user = await User.findById(userId);
        let filter = {};
        if (user.userRole != USER_ROLE.admin) {
            filter.userId = user.id;
        }
        const bookings = await Booking.find(filter, 'id');
        const payments = await Payment.find({ booking: { $in: bookings } }).populate('booking');
        return payments;
    } catch (error) {
        logger.error('Error fetching payments', error);
        throw error;
    }
};

const createCheckoutSession = async (bookingId) => {
    try {
        const booking = await Booking.findById(bookingId).populate('movieId theatreId');
        if (!booking) {
            throw { err: 'No booking found', code: STATUS.NOT_FOUND };
        }
        if (booking.status == BOOKING_STATUS.successfull) {
            throw { err: 'Booking already confirmed', code: STATUS.FORBIDDEN };
        }

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            customer_email: 'customer@example.com', // In a real app, read from req.user
            line_items: [
                {
                    price_data: {
                        currency: 'inr',
                        product_data: {
                            name: `${booking.movieId.name || 'Movie'} Ticket`,
                            description: `${booking.noOfSeats} seats at ${booking.theatreId.name || 'Theatre'}`,
                        },
                        unit_amount: booking.totalCost * 100, // Stripe expects minimum units (paise/cents)
                    },
                    quantity: 1,
                },
            ],
            mode: 'payment',
            success_url: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/bookings?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/payment/${bookingId}?canceled=true`,
            metadata: {
                bookingId: booking._id.toString()
            }
        });

        logger.info(`Stripe checkout session created for booking ${bookingId}`);
        return { sessionId: session.id, url: session.url };
    } catch (error) {
        logger.error('Error creating Stripe checkout session', error);
        throw error;
    }
};

const handleStripeWebhook = async (eventBody, signature, endpointSecret) => {
    let event;
    try {
        event = stripe.webhooks.constructEvent(eventBody, signature, endpointSecret);
    } catch (err) {
        throw new Error(`Webhook Error: ${err.message}`);
    }

    if (event.type === 'checkout.session.completed') {
        const session = event.data.object;
        const bookingId = session.metadata.bookingId;
        
        logger.info(`Stripe payment succeeded for booking ${bookingId}`);
        // Now process the DB transaction as if payment came manually
        await createPayment({
            bookingId: bookingId,
            amount: session.amount_total / 100 // Convert back to INR
        });

        // Trigger asynchronous email notification (Background Job)
        await sendEmailAsync(
            session.customer_details?.email || 'customer@example.com',
            'Your Movie Ticket is Confirmed!',
            `Payment of ₹${session.amount_total / 100} was successful for your booking ${bookingId}.`
        );
    }

    return { received: true };
};

module.exports = {
    createPayment,
    getPaymentById,
    getAllPayments,
    createCheckoutSession,
    handleStripeWebhook
};