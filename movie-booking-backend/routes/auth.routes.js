const authController = require('../controllers/auth.controller');
const { isAuthenticated } = require('../middlewares/auth.middlewares');
const validate = require('../utils/validator');
const authSchema = require('../validators/auth.validator');

const routes = (app) => {
    app.post(
        '/mba/api/v1/auth/signup',
        validate(authSchema.signup),
        authController.signup
    );

    app.post(
        '/mba/api/v1/auth/signin',
        validate(authSchema.signin),
        authController.signin
    );

    app.patch(
        '/mba/api/v1/auth/reset',
        isAuthenticated,
        validate(authSchema.resetPassword),
        authController.resetPassword
    );
};

module.exports = routes;