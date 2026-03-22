const mongoose = require('mongoose');
const Booking = require('../models/booking.model');
const Show = require('../models/show.model');
const { STATUS } = require('../utils/constants');
const logger = require('../utils/logger');
const lockService = require('./lock.service');

const createBooking = async (data) => {
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
        const show = await Show.findOne({
            movieId: data.movieId,
            theatreId: data.theatreId,
            _id: data.showId
        }).session(session);

        if (!show) {
            throw { err: 'Show not found for the given details', code: STATUS.NOT_FOUND };
        }
        
        const lockedSeats = await lockService.getLockedSeatsCount(show.id);
        const availableSeats = show.noOfSeats - lockedSeats;

        if (availableSeats < data.noOfSeats) {
            throw { err: `Only ${availableSeats} unoccupied seats available, requested ${data.noOfSeats}`, code: STATUS.BAD_REQUEST };
        }

        data.totalCost = data.noOfSeats * show.price;
        const [response] = await Booking.create([data], { session });
        
        // Lock the seats for the payment window
        await lockService.lockSeats(show.id, data.userId, data.noOfSeats);

        await session.commitTransaction();
        logger.info(`Booking created: ${response.id} for user ${data.userId}`);
        return response.populate('movieId theatreId');
    } catch (error) {
        await session.abortTransaction();
        logger.error('Error creating booking', error);
        if (error.name == 'ValidationError') {
            let err = {};
            Object.keys(error.errors).forEach(key => {
                err[key] = error.errors[key].message;
            });
            throw { err: err, code: STATUS.UNPROCESSABLE_ENTITY };
        }
        throw error;
    } finally {
        session.endSession();
    }
};

const updateBooking = async (data, bookingId) => {
    try {
        const response = await Booking.findByIdAndUpdate(bookingId, data, {
            new: true, runValidators: true
        });
        if (!response) {
            throw { err: 'No booking found for the given id', code: STATUS.NOT_FOUND };
        }
        logger.info(`Booking ${bookingId} updated`);
        return response;
    } catch (error) {
        if (error.name == 'ValidationError') {
            let err = {};
            Object.keys(error.errors).forEach(key => {
                err[key] = error.errors[key].message;
            });
            throw { err: err, code: STATUS.UNPROCESSABLE_ENTITY };
        }
        logger.error('Error updating booking', error);
        throw error;
    }
};

const getBookings = async (data) => {
    try {
        const response = await Booking.find(data).populate('movieId theatreId').sort({ createdAt: -1 });
        return response;
    } catch (error) {
        throw error;
    }
};

const getAllBookings = async () => {
    try {
        const response = await Booking.find().populate('movieId theatreId userId').sort({ createdAt: -1 });
        return response;
    } catch (error) {
        throw error;
    }
};

const getBookingById = async (id, userId) => {
    try {
        const response = await Booking.findById(id).populate('movieId theatreId');
        if (!response) {
            throw { err: 'No booking records found for the id', code: STATUS.NOT_FOUND };
        }
        if (response.userId.toString() !== userId.toString()) {
            throw { err: 'Not authorized to access this booking', code: STATUS.UNAUTHORISED };
        }
        return response;
    } catch (error) {
        logger.error('Error fetching booking by id', error);
        throw error;
    }
};

module.exports = {
    createBooking,
    updateBooking,
    getBookings,
    getAllBookings,
    getBookingById
};