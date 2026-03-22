const theatreService = require('../services/theatre.service');
const { successResponse, errorResponse } = require('../utils/responsebody');
const logger = require('../utils/logger');
const sendMail = require('../services/email.service');

const create = async (req, res) => {
    try {
        const response = await theatreService.createTheatre({ ...req.body, owner: req.user });
        sendMail('Successfully created a theatre', req.user, 'You have successfully created a new theatre');
        return res.status(201).json(successResponse(response, 'Successfully created the theatre'));
    } catch (error) {
        if (error.err) return res.status(error.code).json(errorResponse(error.err));
        logger.error('Create theatre error', error);
        return res.status(500).json(errorResponse(error.message));
    }
};

const destroy = async (req, res) => {
    try {
        const response = await theatreService.deleteTheatre(req.params.id);
        return res.status(200).json(successResponse(response, 'Successfully deleted the theatre'));
    } catch (error) {
        if (error.err) return res.status(error.code).json(errorResponse(error.err));
        logger.error('Delete theatre error', error);
        return res.status(500).json(errorResponse(error.message));
    }
};

const getTheatre = async (req, res) => {
    try {
        const response = await theatreService.getTheatre(req.params.id);
        return res.status(200).json(successResponse(response));
    } catch (error) {
        if (error.err) return res.status(error.code).json(errorResponse(error.err));
        logger.error('Get theatre error', error);
        return res.status(500).json(errorResponse(error.message));
    }
};

const getTheatres = async (req, res) => {
    try {
        const { theatres, meta } = await theatreService.getAllTheatres(req.query);
        return res.status(200).json(successResponse(theatres, 'Successfully fetched theatres', meta));
    } catch (error) {
        logger.error('Get theatres error', error);
        return res.status(500).json(errorResponse(error.message));
    }
};

const update = async (req, res) => {
    try {
        const response = await theatreService.updateTheatre(req.params.id, req.body);
        return res.status(200).json(successResponse(response, 'Successfully updated the theatre'));
    } catch (error) {
        if (error.err) return res.status(error.code).json(errorResponse(error.err));
        logger.error('Update theatre error', error);
        return res.status(500).json(errorResponse(error.message));
    }
};

const updateMovies = async (req, res) => {
    try {
        const response = await theatreService.updateMoviesInTheatres(req.params.id, req.body.movieIds, req.body.insert);
        return res.status(200).json(successResponse(response, 'Successfully updated movies in the theatre'));
    } catch (error) {
        if (error.err) return res.status(error.code).json(errorResponse(error.err));
        logger.error('Update theatre movies error', error);
        return res.status(500).json(errorResponse(error.message));
    }
};

const getMovies = async (req, res) => {
    try {
        const response = await theatreService.getMoviesInATheatre(req.params.id);
        return res.status(200).json(successResponse(response));
    } catch (error) {
        if (error.err) return res.status(error.code).json(errorResponse(error.err));
        logger.error('Get theatre movies error', error);
        return res.status(500).json(errorResponse(error.message));
    }
};

const checkMovie = async (req, res) => {
    try {
        const response = await theatreService.checkMovieInATheatre(req.params.theatreId, req.params.movieId);
        return res.status(200).json(successResponse(response));
    } catch (error) {
        if (error.err) return res.status(error.code).json(errorResponse(error.err));
        logger.error('Check movie in theatre error', error);
        return res.status(500).json(errorResponse(error.message));
    }
};

module.exports = { create, destroy, getTheatre, getTheatres, update, updateMovies, getMovies, checkMovie };