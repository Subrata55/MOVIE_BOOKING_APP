const movieService = require('../services/movie.service');
const { successResponse, errorResponse } = require('../utils/responsebody');
const logger = require('../utils/logger');

const createMovie = async (req, res) => {
    try {
        const response = await movieService.createMovie(req.body);
        return res.status(201).json(successResponse(response, 'Successfully created the movie'));
    } catch (error) {
        if (error.err) return res.status(error.code).json(errorResponse(error.err));
        logger.error('Create movie error', error);
        return res.status(500).json(errorResponse(error.message));
    }
};

const deleteMovie = async (req, res) => {
    try {
        const response = await movieService.deleteMovie(req.params.id);
        return res.status(200).json(successResponse(response, 'Successfully deleted the movie'));
    } catch (error) {
        if (error.err) return res.status(error.code).json(errorResponse(error.err));
        logger.error('Delete movie error', error);
        return res.status(500).json(errorResponse(error.message));
    }
};

const getMovie = async (req, res) => {
    try {
        const response = await movieService.getMoviById(req.params.id);
        return res.status(200).json(successResponse(response));
    } catch (error) {
        if (error.err) return res.status(error.code).json(errorResponse(error.err));
        logger.error('Get movie error', error);
        return res.status(500).json(errorResponse(error.message));
    }
};

const updateMovie = async (req, res) => {
    try {
        const response = await movieService.updateMovie(req.params.id, req.body);
        return res.status(200).json(successResponse(response, 'Successfully updated the movie'));
    } catch (error) {
        if (error.err) return res.status(error.code).json(errorResponse(error.err));
        logger.error('Update movie error', error);
        return res.status(500).json(errorResponse(error.message));
    }
};

const getMovies = async (req, res) => {
    try {
        const { movies, meta } = await movieService.fetchMovies(req.query);
        return res.status(200).json(successResponse(movies, 'Successfully fetched movies', meta));
    } catch (error) {
        if (error.err) return res.status(error.code).json(errorResponse(error.err));
        logger.error('Get movies error', error);
        return res.status(500).json(errorResponse(error.message));
    }
};

module.exports = { createMovie, deleteMovie, getMovie, updateMovie, getMovies };