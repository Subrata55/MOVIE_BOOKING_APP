const { successResponse, errorResponse } = require('../utils/responsebody');
const bookingService = require('../services/booking.services');
const lockService = require('../services/lock.service');
const logger = require('../utils/logger');

const create = async (req, res) => {
    try {
        const response = await bookingService.createBooking({ ...req.body, userId: req.user });
        
        // Emit socket update for the show's locked seats
        if (req.app.get('io')) {
            const totalLocked = await lockService.getLockedSeatsCount(req.body.showId);
            req.app.get('io').to(`show:${req.body.showId}`).emit('seatUpdate', { showId: req.body.showId, totalLocked });
        }
        
        return res.status(201).json(successResponse(response, 'Successfully created a booking'));
    } catch (error) {
        if (error.err) return res.status(error.code).json(errorResponse(error.err));
        logger.error('Create booking error', error);
        return res.status(500).json(errorResponse(error.message));
    }
};

const update = async (req, res) => {
    try {
        const response = await bookingService.updateBooking(req.body, req.params.id);
        return res.status(200).json(successResponse(response, 'Successfully updated the booking'));
    } catch (error) {
        if (error.err) return res.status(error.code).json(errorResponse(error.err));
        logger.error('Update booking error', error);
        return res.status(500).json(errorResponse(error.message));
    }
};

const getBookings = async (req, res) => {
    try {
        const response = await bookingService.getBookings({ userId: req.user });
        return res.status(200).json(successResponse(response, 'Successfully fetched bookings'));
    } catch (error) {
        logger.error('Get bookings error', error);
        return res.status(500).json(errorResponse(error.message));
    }
};

const getAllBookings = async (req, res) => {
    try {
        const response = await bookingService.getAllBookings();
        return res.status(200).json(successResponse(response, 'Successfully fetched all bookings'));
    } catch (error) {
        logger.error('Get all bookings error', error);
        return res.status(500).json(errorResponse(error.message));
    }
};

const getBookingById = async (req, res) => {
    try {
        const response = await bookingService.getBookingById(req.params.id, req.user);
        return res.status(200).json(successResponse(response, 'Successfully fetched the booking'));
    } catch (error) {
        if (error.err) return res.status(error.code).json(errorResponse(error.err));
        logger.error('Get booking by id error', error);
        return res.status(500).json(errorResponse(error.message));
    }
};

const lock = async (req, res) => {
    try {
        const { showId, noOfSeats } = req.body;
        const success = await lockService.lockSeats(showId, req.user, noOfSeats);
        if (success) {
            // Emit to sockets
            if (req.app.get('io')) {
                const totalLocked = await lockService.getLockedSeatsCount(showId);
                req.app.get('io').to(`show:${showId}`).emit('seatUpdate', { showId, totalLocked });
            }
            return res.status(200).json(successResponse({ locked: true }, 'Seats locked temporarily'));
        }
        return res.status(400).json(errorResponse('Failed to lock seats'));
    } catch (error) {
        return res.status(500).json(errorResponse(error.message));
    }
};

const unlock = async (req, res) => {
    try {
        const { showId } = req.body;
        await lockService.unlockSeats(showId, req.user);
        // Emit to sockets
        if (req.app.get('io')) {
            const totalLocked = await lockService.getLockedSeatsCount(showId);
            req.app.get('io').to(`show:${showId}`).emit('seatUpdate', { showId, totalLocked });
        }
        return res.status(200).json(successResponse({ unlocked: true }, 'Seats unlocked'));
    } catch (error) {
        return res.status(500).json(errorResponse(error.message));
    }
}

module.exports = { create, update, getBookings, getAllBookings, getBookingById, lock, unlock };