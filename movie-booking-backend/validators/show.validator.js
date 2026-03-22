const Joi = require('joi');
const objectId = Joi.string().hex().length(24);

module.exports = {
    createShow: {
        body: Joi.object({
            theatreId: objectId.required(),
            movieId: objectId.required(),
            timing: Joi.string().required(),
            noOfSeats: Joi.number().integer().min(1).required(),
            price: Joi.number().positive().required(),
            format: Joi.string().optional(),
            seatConfiguration: Joi.string().optional()
        })
    },
    updateShow: {
        params: Joi.object({
            id: objectId.required()
        }),
        body: Joi.object({
            theatreId: Joi.forbidden().messages({ 'any.unknown': 'Cannot update theatre for an existing show' }),
            movieId: Joi.forbidden().messages({ 'any.unknown': 'Cannot update movie for an existing show' }),
            timing: Joi.string().optional(),
            noOfSeats: Joi.number().integer().min(1).optional(),
            price: Joi.number().positive().optional(),
            format: Joi.string().optional(),
            seatConfiguration: Joi.string().optional()
        })
    },
    getShows: {
        query: Joi.object({
            theatreId: objectId.optional(),
            movieId: objectId.optional()
        })
    }
};
