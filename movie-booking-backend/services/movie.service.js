const Movie = require('../models/movie.model');
const { STATUS } = require('../utils/constants');
const logger = require('../utils/logger');
const cache = require('../utils/cache');

const createMovie = async (data) => {
    try {
        const movie = await Movie.create(data);
        await cache.del('movies:*');
        logger.info(`Movie created: ${movie.name}`);
        return movie;
    } catch (error) {
        if (error.name == 'ValidationError') {
            let err = {};
            Object.keys(error.errors).forEach((key) => {
                err[key] = error.errors[key].message;
            });
            logger.warn('Movie validation failed', err);
            throw { err: err, code: STATUS.UNPROCESSABLE_ENTITY };
        } else {
            throw error;
        }
    }
};

const deleteMovie = async (id) => {
    try {
        const response = await Movie.findByIdAndDelete(id);
        if (!response) {
            throw { err: 'No movie record found for the id provided', code: STATUS.NOT_FOUND };
        }
        await cache.del('movies:*');
        logger.info(`Movie deleted: ${response.name}`);
        return response;
    } catch (error) {
        logger.error('Error deleting movie', error);
        throw error;
    }
};

const getMoviById = async (id) => {
    const cacheKey = `movie:${id}`;
    const cached = await cache.get(cacheKey);
    if (cached) return cached;

    const movie = await Movie.findById(id);
    if (!movie) {
        throw { err: 'No movie found for the corresponding id provided', code: STATUS.NOT_FOUND };
    }
    await cache.set(cacheKey, movie);
    return movie;
};

const updateMovie = async (id, data) => {
    try {
        const movie = await Movie.findByIdAndUpdate(id, data, { new: true, runValidators: true });
        if (!movie) {
            throw { err: 'No movie found for the given id', code: STATUS.NOT_FOUND };
        }
        await cache.del('movies:*');
        await cache.del(`movie:${id}`);
        logger.info(`Movie updated: ${movie.name}`);
        return movie;
    } catch (error) {
        if (error.name == 'ValidationError') {
            let err = {};
            Object.keys(error.errors).forEach((key) => {
                err[key] = error.errors[key].message;
            });
            throw { err: err, code: STATUS.UNPROCESSABLE_ENTITY };
        } else {
            throw error;
        }
    }
};

const fetchMovies = async (filter) => {
    const page = parseInt(filter.page) || 1;
    const limit = parseInt(filter.limit) || 10;
    const skip = (page - 1) * limit;

    let query = {};
    if (filter.name) {
        query.name = { $regex: filter.name, $options: 'i' };
    }

    const cacheKey = `movies:${JSON.stringify({ query, page, limit })}`;
    const cached = await cache.get(cacheKey);
    if (cached) {
        logger.debug('Movies cache hit');
        return cached;
    }

    const [movies, total] = await Promise.all([
        Movie.find(query).skip(skip).limit(limit).sort({ createdAt: -1 }),
        Movie.countDocuments(query)
    ]);

    const result = {
        movies,
        meta: { page, limit, total, totalPages: Math.ceil(total / limit) }
    };

    await cache.set(cacheKey, result);
    return result;
};

module.exports = {
    createMovie,
    deleteMovie,
    getMoviById,
    updateMovie,
    fetchMovies
};