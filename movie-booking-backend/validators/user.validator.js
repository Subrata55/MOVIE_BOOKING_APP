const Joi = require('joi');

module.exports = {
    updateUser: {
        params: Joi.object({
            id: Joi.string().hex().length(24).required()
        }),
        body: Joi.object({
            userRole: Joi.string().valid('CUSTOMER', 'ADMIN', 'CLIENT').optional(),
            userStatus: Joi.string().valid('APPROVED', 'PENDING', 'REJECTED').optional()
        }).or('userRole', 'userStatus')
            .messages({ 'object.missing': 'At least one of userRole or userStatus is required' })
    }
};
