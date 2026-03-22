const logger = require('../utils/logger');

const sendEmailAsync = async (email, subject, body) => {
    // We execute this in a separate promise to mimic background behavior
    // and avoid blocking the main request-response cycle.
    setImmediate(async () => {
        try {
            logger.info(`[Local Worker] Processing email to ${email}: ${subject}`);
            
            // Mocking the email delay
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            logger.info(`[Local Worker] Email sent successfully to ${email}`);
        } catch (err) {
            logger.error(`[Local Worker] Failed to send email to ${email}: ${err.message}`);
        }
    });
};

module.exports = { sendEmailAsync };
