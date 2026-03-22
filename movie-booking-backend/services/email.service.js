const axios = require('axios');
const User = require('../models/user.model');
const logger = require('../utils/logger');

const sendMail = async (subject, id, content) => {
    try {
        const user = await User.findById(id);
        if (!user) {
            logger.warn(`Email: user ${id} not found, skipping`);
            return;
        }
        if (!process.env.NOTI_SERVICE) {
            logger.warn('NOTI_SERVICE not configured, skipping email');
            return;
        }
        await axios.post(process.env.NOTI_SERVICE + '/notiservice/api/v1/notifications', {
            subject: subject,
            recepientEmails: [user.email],
            content: content
        });
        logger.info(`Email sent to ${user.email}: ${subject}`);
    } catch (error) {
        logger.error(`Failed to send email to user ${id}`, error.message);
        // Don't throw — email failure should not break the main flow
    }
};

module.exports = sendMail;