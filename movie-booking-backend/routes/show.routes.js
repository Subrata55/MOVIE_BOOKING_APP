const showController = require('../controllers/show.controller');
const { isAuthenticated, isAdminOrClient } = require('../middlewares/auth.middlewares');
const validate = require('../utils/validator');
const showSchema = require('../validators/show.validator');

const routes = (app) => {
    app.post(
        '/mba/api/v1/shows',
        isAuthenticated,
        isAdminOrClient,
        validate(showSchema.createShow),
        showController.create
    );

    app.get(
        '/mba/api/v1/shows',
        validate(showSchema.getShows),
        showController.getShows
    );

    app.get(
        '/mba/api/v1/shows/:id',
        showController.getShowById
    );

    app.delete(
        '/mba/api/v1/shows/:id',
        isAuthenticated,
        isAdminOrClient,
        showController.destroy
    );

    app.patch(
        '/mba/api/v1/shows/:id',
        isAuthenticated,
        isAdminOrClient,
        validate(showSchema.updateShow),
        showController.update
    );
};

module.exports = routes;