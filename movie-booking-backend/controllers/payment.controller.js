const paymentService = require('../services/payment.service');
const { BOOKING_STATUS } = require('../utils/constants');
const { successResponse, errorResponse } = require('../utils/responsebody');
const logger = require('../utils/logger');

const create = async (req, res) => {
    try {
        const response = await paymentService.createPayment(req.body);

        if (response.status == BOOKING_STATUS.expired) {
            return res.status(410).json(errorResponse(
                'The payment took more than 5 minutes to get processed, booking expired',
                'Booking expired'
            ));
        }
        if (response.status == BOOKING_STATUS.cancelled) {
            return res.status(402).json(errorResponse(
                'Payment failed, booking was not successful',
                'Payment required'
            ));
        }

        return res.status(200).json(successResponse(response, 'Booking completed successfully'));
    } catch (error) {
        if (error.err) return res.status(error.code).json(errorResponse(error.err));
        logger.error('Create payment error', error);
        return res.status(500).json(errorResponse(error.message));
    }
};

const getPaymentDetailsById = async (req, res) => {
    try {
        const response = await paymentService.getPaymentById(req.params.id);
        return res.status(200).json(successResponse(response, 'Successfully fetched payment details'));
    } catch (error) {
        if (error.err) return res.status(error.code).json(errorResponse(error.err));
        logger.error('Get payment error', error);
        return res.status(500).json(errorResponse(error.message));
    }
};

const getAllPayments = async (req, res) => {
    try {
        const response = await paymentService.getAllPayments(req.user);
        return res.status(200).json(successResponse(response, 'Successfully fetched all payments'));
    } catch (error) {
        logger.error('Get all payments error', error);
        return res.status(500).json(errorResponse(error.message));
    }
};

const createStripeSession = async (req, res) => {
    try {
        const { bookingId } = req.body;
        const response = await paymentService.createCheckoutSession(bookingId);
        return res.status(200).json(successResponse(response, 'Checkout session created'));
    } catch (error) {
        if (error.err) return res.status(error.code).json(errorResponse(error.err));
        logger.error('Create Stripe session error', error);
        return res.status(500).json(errorResponse(error.message));
    }
};

const webhook = async (req, res) => {
    const signature = req.headers['stripe-signature'];
    const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET || 'whsec_test_mock';
    try {
        await paymentService.handleStripeWebhook(req.body, signature, endpointSecret);
        return res.status(200).json({ received: true });
    } catch (error) {
        logger.error('Stripe webhook error', error);
        return res.status(400).send(`Webhook Error: ${error.message}`);
    }
};

module.exports = { create, getPaymentDetailsById, getAllPayments, createStripeSession, webhook };