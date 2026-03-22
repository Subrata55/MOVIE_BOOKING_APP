const Joi = require('joi');

module.exports = {
    createMovie: {
        body: Joi.object({
            name: Joi.string().min(2).required(),
            description: Joi.string().min(5).required(),
            casts: Joi.array().items(Joi.string()).min(1).required()
                .messages({ 'array.min': 'At least one cast member is required' }),
            trailerUrl: Joi.string().uri().required()
                .messages({ 'string.uri': 'Trailer URL must be a valid URL' }),
            language: Joi.string().optional().default('English'),
            releaseDate: Joi.string().required(),
            director: Joi.string().required(),
            releaseStatus: Joi.string().optional().default('RELEASED'),
            poster: Joi.string().required()
        })
    },
    getMovie: {
        params: Joi.object({
            id: Joi.string().hex().length(24).required()
                .messages({ 'string.hex': 'Invalid movie ID format' })
        })
    },
    getMovies: {
        query: Joi.object({
            name: Joi.string().optional(),
            page: Joi.number().integer().min(1).optional().default(1),
            limit: Joi.number().integer().min(1).max(100).optional().default(10)
        })
    }
};
