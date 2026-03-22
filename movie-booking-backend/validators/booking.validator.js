const Joi = require('joi');
const objectId = Joi.string().hex().length(24);

module.exports = {
    createBooking: {
        body: Joi.object({
            theatreId: objectId.required().messages({ 'any.required': 'Theatre ID is required' }),
            movieId: objectId.required().messages({ 'any.required': 'Movie ID is required' }),
            showId: objectId.required().messages({ 'any.required': 'Show ID is required' }),
            timing: Joi.string().required().messages({ 'any.required': 'Timing is required' }),
            noOfSeats: Joi.number().integer().min(1).required()
                .messages({ 'any.required': 'Number of seats is required', 'number.min': 'At least 1 seat required' }),
            seat: Joi.string().optional()
        })
    },
    updateBooking: {
        params: Joi.object({
            id: objectId.required()
        }),
        body: Joi.object({
            status: Joi.string().valid('CANCELLED', 'SUCCESSFULL', 'IN_PROCESS', 'EXPIRED').optional(),
            timing: Joi.string().optional(),
            noOfSeats: Joi.number().integer().min(1).optional()
        })
    }
};
