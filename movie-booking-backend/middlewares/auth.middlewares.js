const jwt = require('jsonwebtoken');
const { errorResponse } = require('../utils/responsebody');
const userService = require('../services/user.service');
const { USER_ROLE, STATUS } = require('../utils/constants');
const logger = require('../utils/logger');

const isAuthenticated = async (req, res, next) => {
    try {
        const token = req.headers['x-access-token'];
        if (!token) {
            return res.status(STATUS.FORBIDDEN).json(errorResponse('No token provided'));
        }
        const response = jwt.verify(token, process.env.AUTH_KEY);
        if (!response) {
            return res.status(STATUS.UNAUTHORISED).json(errorResponse('Token not verified'));
        }
        const user = await userService.getUserById(response.id);
        req.user = user.id;
        next();
    } catch (error) {
        if (error.name === 'JsonWebTokenError') {
            return res.status(STATUS.UNAUTHORISED).json(errorResponse(error.message));
        }
        if (error.name === 'TokenExpiredError') {
            return res.status(STATUS.UNAUTHORISED).json(errorResponse('Token has expired, please login again'));
        }
        if (error.code == STATUS.NOT_FOUND) {
            return res.status(error.code).json(errorResponse("User doesn't exist"));
        }
        logger.error('Authentication error', error);
        return res.status(STATUS.INTERNAL_SERVER_ERROR).json(errorResponse('Authentication failed'));
    }
};

const isAdmin = async (req, res, next) => {
    try {
        const user = await userService.getUserById(req.user);
        if (user.userRole != USER_ROLE.admin) {
            return res.status(STATUS.UNAUTHORISED).json(errorResponse('Admin access required'));
        }
        next();
    } catch (error) {
        logger.error('Admin check error', error);
        return res.status(STATUS.INTERNAL_SERVER_ERROR).json(errorResponse('Authorization failed'));
    }
};

const isClient = async (req, res, next) => {
    try {
        const user = await userService.getUserById(req.user);
        if (user.userRole != USER_ROLE.client) {
            return res.status(STATUS.UNAUTHORISED).json(errorResponse('Client access required'));
        }
        next();
    } catch (error) {
        logger.error('Client check error', error);
        return res.status(STATUS.INTERNAL_SERVER_ERROR).json(errorResponse('Authorization failed'));
    }
};

const isAdminOrClient = async (req, res, next) => {
    try {
        const user = await userService.getUserById(req.user);
        if (user.userRole != USER_ROLE.admin && user.userRole != USER_ROLE.client) {
            return res.status(STATUS.UNAUTHORISED).json(errorResponse('Admin or Client access required'));
        }
        next();
    } catch (error) {
        logger.error('AdminOrClient check error', error);
        return res.status(STATUS.INTERNAL_SERVER_ERROR).json(errorResponse('Authorization failed'));
    }
};

module.exports = {
    isAuthenticated,
    isAdmin,
    isClient,
    isAdminOrClient
};