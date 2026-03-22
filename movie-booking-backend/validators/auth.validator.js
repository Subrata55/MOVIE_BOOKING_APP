const Joi = require('joi');

module.exports = {
    signup: {
        body: Joi.object({
            name: Joi.string().min(2).max(50).required()
                .messages({ 'any.required': 'Name is required', 'string.min': 'Name must be at least 2 characters' }),
            email: Joi.string().email().required()
                .messages({ 'any.required': 'Email is required', 'string.email': 'Please provide a valid email' }),
            password: Joi.string().min(6).max(128).required()
                .messages({ 'any.required': 'Password is required', 'string.min': 'Password must be at least 6 characters' }),
            userRole: Joi.string().valid('CUSTOMER', 'ADMIN', 'CLIENT').optional()
        })
    },
    signin: {
        body: Joi.object({
            email: Joi.string().email().required()
                .messages({ 'any.required': 'Email is required' }),
            password: Joi.string().required()
                .messages({ 'any.required': 'Password is required' })
        })
    },
    resetPassword: {
        body: Joi.object({
            oldPassword: Joi.string().required()
                .messages({ 'any.required': 'Old password is required' }),
            newPassword: Joi.string().min(6).max(128).required()
                .messages({ 'any.required': 'New password is required', 'string.min': 'New password must be at least 6 characters' })
        })
    }
};
