const Joi = require('joi');
const objectId = Joi.string().hex().length(24);

module.exports = {
    createPayment: {
        body: Joi.object({
            bookingId: objectId.required().messages({ 'any.required': 'Booking ID is required' }),
            amount: Joi.number().positive().required().messages({ 'any.required': 'Amount is required' })
        })
    }
};
