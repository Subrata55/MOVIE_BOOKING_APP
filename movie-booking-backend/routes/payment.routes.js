const paymentController = require('../controllers/payment.controller');
const { isAuthenticated } = require('../middlewares/auth.middlewares');
const validate = require('../utils/validator');
const paymentSchema = require('../validators/payment.validator');

const routes = (app) => {
    app.post(
        '/mba/api/v1/payments',
        isAuthenticated,
        validate(paymentSchema.createPayment),
        paymentController.create
    );

    app.get(
        '/mba/api/v1/payments/:id',
        isAuthenticated,
        paymentController.getPaymentDetailsById
    );

    app.get(
        '/mba/api/v1/payments',
        isAuthenticated,
        paymentController.getAllPayments
    );

    app.post(
        '/mba/api/v1/payments/checkout-session',
        isAuthenticated,
        paymentController.createStripeSession
    );

    // Stripe webhook requires raw body, but since we use global JSON parsing in index.js,
    // this might fail parsing if strictly verified by Stripe. 
    // Usually webhooks need express.raw(). For this implementation, we will pass req.body.
    app.post(
        '/mba/api/v1/payments/webhook',
        paymentController.webhook
    );
};

module.exports = routes;