const { STATUS, USER_ROLE, BOOKING_STATUS } = require('../utils/constants');
const { errorResponse } = require('../utils/responsebody');
const userService = require('../services/user.service');

const canChangeStatus = async (req, res, next) => {
    try {
        const user = await userService.getUserById(req.user);
        if (user.userRole == USER_ROLE.customer && req.body.status && req.body.status != BOOKING_STATUS.cancelled) {
            return res.status(STATUS.UNAUTHORISED).json(errorResponse('Customers can only cancel bookings'));
        }
        next();
    } catch (error) {
        return res.status(STATUS.INTERNAL_SERVER_ERROR).json(errorResponse('Authorization check failed'));
    }
};

module.exports = { canChangeStatus };