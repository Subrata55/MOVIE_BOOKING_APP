const userService = require('../services/user.service');
const { successResponse, errorResponse } = require('../utils/responsebody');
const logger = require('../utils/logger');

const update = async (req, res) => {
    try {
        const response = await userService.updateUserRoleOrStatus(req.body, req.params.id);
        return res.status(200).json(successResponse(
            { id: response.id, name: response.name, email: response.email, role: response.userRole, status: response.userStatus },
            'Successfully updated the user'
        ));
    } catch (error) {
        if (error.err) return res.status(error.code).json(errorResponse(error.err));
        logger.error('Update user error', error);
        return res.status(500).json(errorResponse(error.message));
    }
};

module.exports = { update };