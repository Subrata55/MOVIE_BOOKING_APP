const Joi = require('joi');
const objectId = Joi.string().hex().length(24);

module.exports = {
    createTheatre: {
        body: Joi.object({
            name: Joi.string().min(5).required(),
            description: Joi.string().optional(),
            city: Joi.string().required(),
            pincode: Joi.number().integer().required(),
            address: Joi.string().optional()
        })
    },
    getTheatres: {
        query: Joi.object({
            city: Joi.string().optional(),
            pincode: Joi.number().integer().optional(),
            name: Joi.string().optional(),
            movieId: Joi.string().hex().length(24).optional(),
            page: Joi.number().integer().min(1).optional().default(1),
            limit: Joi.number().integer().min(1).max(100).optional().default(10),
            skip: Joi.number().integer().min(0).optional()
        })
    },
    updateMovies: {
        params: Joi.object({
            id: objectId.required()
        }),
        body: Joi.object({
            movieIds: Joi.array().items(objectId).min(1).required()
                .messages({ 'array.min': 'At least one movie ID is required' }),
            insert: Joi.boolean().required()
                .messages({ 'any.required': 'insert parameter (true/false) is required' })
        })
    }
};
