const mongoose = require('mongoose');
const Show = require('../models/show.model');
const Theatre = require('../models/theatre.model');
const { STATUS } = require('../utils/constants');
const logger = require('../utils/logger');
const cache = require('../utils/cache');

const createShow = async (data) => {
    try {
        const theatre = await Theatre.findById(data.theatreId);
        if (!theatre) {
            throw { err: 'No theatre found', code: STATUS.NOT_FOUND };
        }
        if (theatre.movies.indexOf(data.movieId) == -1) {
            throw { err: 'Movie is currently not available in the requested theatre', code: STATUS.NOT_FOUND };
        }
        const response = await Show.create(data);
        await cache.del('shows:*');
        logger.info(`Show created: ${response.id} at theatre ${data.theatreId}`);
        return response;
    } catch (error) {
        if (error.name == 'ValidationError') {
            let err = {};
            Object.keys(error.errors).forEach(key => {
                err[key] = error.errors[key].message;
            });
            throw { err, code: STATUS.UNPROCESSABLE_ENTITY };
        }
        throw error;
    }
};

const getShows = async (data) => {
    try {
        let filter = {};
        if (data.theatreId) filter.theatreId = data.theatreId;
        if (data.movieId) filter.movieId = data.movieId;

        const cacheKey = `shows:${JSON.stringify(filter)}`;
        const cached = await cache.get(cacheKey);
        if (cached) {
            logger.debug('Shows cache hit');
            return cached;
        }

        const response = await Show.find(filter).populate('theatreId movieId');
        await cache.set(cacheKey, response);
        return response;
    } catch (error) {
        throw error;
    }
};

const deleteShow = async (id) => {
    try {
        const response = await Show.findByIdAndDelete(id);
        if (!response) {
            throw { err: 'No show found', code: STATUS.NOT_FOUND };
        }
        await cache.del('shows:*');
        logger.info(`Show deleted: ${id}`);
        return response;
    } catch (error) {
        throw error;
    }
};

const updateShow = async (id, data) => {
    try {
        const response = await Show.findByIdAndUpdate(id, data, {
            new: true, runValidators: true
        });
        if (!response) {
            throw { err: 'No show found for the given id', code: STATUS.NOT_FOUND };
        }
        await cache.del('shows:*');
        logger.info(`Show updated: ${id}`);
        return response;
    } catch (error) {
        if (error.name == 'ValidationError') {
            let err = {};
            Object.keys(error.errors).forEach(key => {
                err[key] = error.errors[key].message;
            });
            throw { err, code: STATUS.UNPROCESSABLE_ENTITY };
        }
        logger.error('Error updating show', error);
        throw error;
    }
};

const getShowById = async (id) => {
    try {
        const response = await Show.findById(id).populate('theatreId movieId');
        if (!response) {
            throw { err: 'No show found', code: STATUS.NOT_FOUND };
        }
        return response;
    } catch (error) {
        throw error;
    }
};

module.exports = {
    createShow,
    getShows,
    deleteShow,
    updateShow,
    getShowById
};