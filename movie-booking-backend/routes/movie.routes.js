const movieController = require('../controllers/movie.controller');
const { isAuthenticated, isAdminOrClient } = require('../middlewares/auth.middlewares');
const validate = require('../utils/validator');
const movieSchema = require('../validators/movie.validator');

const routes = (app) => {
    // CREATE
    app.post(
        '/mba/api/v1/movies',
        isAuthenticated,
        isAdminOrClient,
        validate(movieSchema.createMovie),
        movieController.createMovie
    );

    // DELETE
    app.delete(
        '/mba/api/v1/movies/:id',
        isAuthenticated,
        isAdminOrClient,
        validate(movieSchema.getMovie),
        movieController.deleteMovie
    );

    // READ single
    app.get(
        '/mba/api/v1/movies/:id',
        validate(movieSchema.getMovie),
        movieController.getMovie
    );

    // UPDATE (full)
    app.put(
        '/mba/api/v1/movies/:id',
        isAuthenticated,
        isAdminOrClient,
        movieController.updateMovie
    );

    // UPDATE (partial)
    app.patch(
        '/mba/api/v1/movies/:id',
        isAuthenticated,
        isAdminOrClient,
        movieController.updateMovie
    );

    // READ all (with pagination)
    app.get(
        '/mba/api/v1/movies',
        validate(movieSchema.getMovies),
        movieController.getMovies
    );
};

module.exports = routes;