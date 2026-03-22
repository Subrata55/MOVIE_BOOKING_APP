const theatreController = require('../controllers/theatre.controller');
const { isAuthenticated, isAdminOrClient } = require('../middlewares/auth.middlewares');
const validate = require('../utils/validator');
const theatreSchema = require('../validators/theatre.validator');

const routes = (app) => {
    // CREATE
    app.post(
        '/mba/api/v1/theatres',
        isAuthenticated,
        isAdminOrClient,
        validate(theatreSchema.createTheatre),
        theatreController.create
    );

    // DELETE
    app.delete(
        '/mba/api/v1/theatres/:id',
        isAuthenticated,
        isAdminOrClient,
        theatreController.destroy
    );

    // READ single
    app.get(
        '/mba/api/v1/theatres/:id',
        theatreController.getTheatre
    );

    // READ all (with pagination)
    app.get(
        '/mba/api/v1/theatres',
        validate(theatreSchema.getTheatres),
        theatreController.getTheatres
    );

    // UPDATE
    app.patch(
        '/mba/api/v1/theatres/:id',
        isAuthenticated,
        isAdminOrClient,
        theatreController.update
    );

    app.put(
        '/mba/api/v1/theatres/:id',
        isAuthenticated,
        isAdminOrClient,
        theatreController.update
    );

    // UPDATE movies in theatre — FIXED: added missing auth middleware
    app.patch(
        '/mba/api/v1/theatres/:id/movies',
        isAuthenticated,
        isAdminOrClient,
        validate(theatreSchema.updateMovies),
        theatreController.updateMovies
    );

    app.get(
        '/mba/api/v1/theatres/:id/movies',
        theatreController.getMovies
    );

    app.get(
        '/mba/api/v1/theatres/:theatreId/movies/:movieId',
        theatreController.checkMovie
    );
};

module.exports = routes;