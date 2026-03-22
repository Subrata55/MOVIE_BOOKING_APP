const Theatre = require('../models/theatre.model');
const Movie = require('../models/movie.model');
const { STATUS } = require('../utils/constants');
const logger = require('../utils/logger');

const createTheatre = async (data) => {
    try {
        const response = await Theatre.create(data);
        logger.info(`Theatre created: ${response.name}`);
        return response;
    } catch (error) {
        if (error.name == 'ValidationError') {
            let err = {};
            Object.keys(error.errors).forEach((key) => {
                err[key] = error.errors[key].message;
            });
            throw { err: err, code: STATUS.UNPROCESSABLE_ENTITY };
        }
        logger.error('Error creating theatre', error);
        throw error;
    }
};

const deleteTheatre = async (id) => {
    try {
        const response = await Theatre.findByIdAndDelete(id);
        if (!response) {
            throw { err: 'No record of a theatre found for the given id', code: STATUS.NOT_FOUND };
        }
        logger.info(`Theatre deleted: ${response.name}`);
        return response;
    } catch (error) {
        logger.error('Error deleting theatre', error);
        throw error;
    }
};

const getTheatre = async (id) => {
    try {
        const response = await Theatre.findById(id);
        if (!response) {
            throw { err: 'No theatre found for the given id', code: STATUS.NOT_FOUND };
        }
        return response;
    } catch (error) {
        logger.error('Error fetching theatre', error);
        throw error;
    }
};

const getAllTheatres = async (data) => {
    try {
        let query = {};
        const page = parseInt(data?.page) || 1;
        const limit = parseInt(data?.limit) || 10;
        const skip = (page - 1) * limit;

        if (data && data.city) query.city = data.city;
        if (data && data.pincode) query.pincode = data.pincode;
        if (data && data.name) query.name = { $regex: data.name, $options: 'i' };
        if (data && data.movieId) query.movies = { $all: data.movieId };

        const [theatres, total] = await Promise.all([
            Theatre.find(query).skip(skip).limit(limit),
            Theatre.countDocuments(query)
        ]);

        return {
            theatres,
            meta: { page, limit, total, totalPages: Math.ceil(total / limit) }
        };
    } catch (error) {
        logger.error('Error fetching theatres', error);
        throw error;
    }
};

const updateTheatre = async (id, data) => {
    try {
        const response = await Theatre.findByIdAndUpdate(id, data, {
            new: true, runValidators: true
        });
        if (!response) {
            throw { err: 'No theatre found for the given id', code: STATUS.NOT_FOUND };
        }
        logger.info(`Theatre updated: ${response.name}`);
        return response;
    } catch (error) {
        if (error.name == 'ValidationError') {
            let err = {};
            Object.keys(error.errors).forEach((key) => {
                err[key] = error.errors[key].message;
            });
            throw { err: err, code: STATUS.UNPROCESSABLE_ENTITY };
        }
        throw error;
    }
};

const updateMoviesInTheatres = async (theatreId, movieIds, insert) => {
    try {
        let theatre;
        if (insert) {
            theatre = await Theatre.findByIdAndUpdate(
                { _id: theatreId },
                { $addToSet: { movies: { $each: movieIds } } },
                { new: true }
            );
        } else {
            theatre = await Theatre.findByIdAndUpdate(
                { _id: theatreId },
                { $pull: { movies: { $in: movieIds } } },
                { new: true }
            );
        }
        if (!theatre) {
            throw { code: STATUS.NOT_FOUND, err: 'No theatre found for the given id' };
        }
        logger.info(`Theatre ${theatreId} movies updated (insert=${insert})`);
        return theatre.populate('movies');
    } catch (error) {
        logger.error('Error updating movies in theatre', error);
        throw error;
    }
};

const getMoviesInATheatre = async (id) => {
    try {
        const theatre = await Theatre.findById(id, { name: 1, movies: 1, address: 1 }).populate('movies');
        if (!theatre) {
            throw { err: 'No theatre with the given id found', code: STATUS.NOT_FOUND };
        }
        return theatre;
    } catch (error) {
        logger.error('Error fetching movies in theatre', error);
        throw error;
    }
};

const checkMovieInATheatre = async (theatreId, movieId) => {
    try {
        let response = await Theatre.findById(theatreId);
        if (!response) {
            throw { err: 'No such theatre found for the given id', code: STATUS.NOT_FOUND };
        }
        return response.movies.indexOf(movieId) != -1;
    } catch (error) {
        logger.error('Error checking movie in theatre', error);
        throw error;
    }
};

module.exports = {
    createTheatre,
    deleteTheatre,
    getTheatre,
    getAllTheatres,
    updateTheatre,
    updateMoviesInTheatres,
    getMoviesInATheatre,
    checkMovieInATheatre
};