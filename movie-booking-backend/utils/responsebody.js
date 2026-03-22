/**
 * Standardized API response factory functions.
 * Replaces the old shared mutable singletons that caused race conditions.
 */

const successResponse = (data, message, meta) => ({
    success: true,
    data: data ?? null,
    message: message || 'Request processed successfully',
    error: null,
    ...(meta ? { meta } : {})
});

const errorResponse = (error, message) => ({
    success: false,
    data: null,
    message: message || 'Something went wrong, cannot process the request',
    error: error ?? null,
    meta: null
});

module.exports = {
    successResponse,
    errorResponse
};