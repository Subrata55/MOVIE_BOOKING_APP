const showService = require('../services/show.service');
const lockService = require('../services/lock.service');
const { successResponse, errorResponse } = require('../utils/responsebody');
const logger = require('../utils/logger');

const create = async (req, res) => {
    try {
        const response = await showService.createShow(req.body);
        return res.status(201).json(successResponse(response, 'Successfully created the show'));
    } catch (error) {
        if (error.err) return res.status(error.code).json(errorResponse(error.err));
        logger.error('Create show error', error);
        // Fixed: was returning 200 on error, now returns 500
        return res.status(500).json(errorResponse(error.message));
    }
};

const getShows = async (req, res) => {
    try {
        const response = await showService.getShows(req.query);
        return res.status(200).json(successResponse(response, 'Successfully fetched shows'));
    } catch (error) {
        if (error.err) return res.status(error.code).json(errorResponse(error.err));
        logger.error('Get shows error', error);
        // Fixed: was missing .json() — client got a hanging response
        return res.status(500).json(errorResponse(error.message));
    }
};

const destroy = async (req, res) => {
    try {
        const response = await showService.deleteShow(req.params.id);
        return res.status(200).json(successResponse(response, 'Successfully deleted the show'));
    } catch (error) {
        if (error.err) return res.status(error.code).json(errorResponse(error.err));
        logger.error('Delete show error', error);
        return res.status(500).json(errorResponse(error.message));
    }
};

const update = async (req, res) => {
    try {
        const response = await showService.updateShow(req.params.id, req.body);
        return res.status(200).json(successResponse(response, 'Successfully updated the show'));
    } catch (error) {
        if (error.err) return res.status(error.code).json(errorResponse(error.err));
        logger.error('Update show error', error);
        return res.status(500).json(errorResponse(error.message));
    }
};

const getShowById = async (req, res) => {
    try {
        const response = await showService.getShowById(req.params.id);
        const lockedSeats = await lockService.getLockedSeatsCount(req.params.id);
        const data = response.toObject ? response.toObject() : response;
        data.availableSeats = data.noOfSeats - lockedSeats;
        
        return res.status(200).json(successResponse(data, 'Successfully fetched show'));
    } catch (error) {
        if (error.err) return res.status(error.code).json(errorResponse(error.err));
        logger.error('Get show by id error', error);
        return res.status(500).json(errorResponse(error.message));
    }
}

module.exports = { create, getShows, destroy, update, getShowById };