const bookingController = require('../controllers/booking.controller');
const { isAuthenticated, isAdmin } = require('../middlewares/auth.middlewares');
const { canChangeStatus } = require('../middlewares/booking.middlewares');
const validate = require('../utils/validator');
const bookingSchema = require('../validators/booking.validator');

const routes = (app) => {
    app.post(
        '/mba/api/v1/bookings',
        isAuthenticated,
        validate(bookingSchema.createBooking),
        bookingController.create
    );

    app.patch(
        '/mba/api/v1/bookings/:id',
        isAuthenticated,
        validate(bookingSchema.updateBooking),
        canChangeStatus,
        bookingController.update
    );

    app.get(
        '/mba/api/v1/bookings',
        isAuthenticated,
        bookingController.getBookings
    );

    app.get(
        '/mba/api/v1/bookings/all',
        isAuthenticated,
        isAdmin,
        bookingController.getAllBookings
    );

    app.get(
        '/mba/api/v1/bookings/:id',
        isAuthenticated,
        bookingController.getBookingById
    );

    app.post(
        '/mba/api/v1/bookings/lock',
        isAuthenticated,
        bookingController.lock
    );

    app.post(
        '/mba/api/v1/bookings/unlock',
        isAuthenticated,
        bookingController.unlock
    );
};

module.exports = routes;