const userController = require('../controllers/user.controller');
const { isAuthenticated, isAdmin } = require('../middlewares/auth.middlewares');
const validate = require('../utils/validator');
const userSchema = require('../validators/user.validator');

const route = (app) => {
    app.patch(
        '/mba/api/v1/user/:id',
        isAuthenticated,
        validate(userSchema.updateUser),
        isAdmin,
        userController.update
    );
};

module.exports = route;