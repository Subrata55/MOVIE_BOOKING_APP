require('dotenv').config();

const express = require('express');
// const env = require('dotenv');
const cors = require('cors');
const mongoose = require('mongoose');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const morgan = require('morgan');
const logger = require('./utils/logger');
const { errorResponse } = require('./utils/responsebody');
const http = require('http');
const { Server } = require('socket.io');

const MovieRoutes = require('./routes/movie.routes');
const theatreRoutes = require('./routes/theatre.routes');
const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const bookingRoutes = require('./routes/booking.routes');
const showRoutes = require('./routes/show.routes');
const paymentRoutes = require('./routes/payment.routes');

// env.config();
const app = express();

// ─── Security Middleware ───────────────────────────────────────
app.use(helmet());
app.use(mongoSanitize());

// ─── CORS Configuration ───────────────────────────────────────
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true
}));

// ─── Rate Limiting ─────────────────────────────────────────────
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    message: errorResponse('Too many auth attempts, please try again later')
});
app.use('/mba/api/v1/auth', authLimiter);

const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: errorResponse('Too many requests, please try again later')
});
app.use(generalLimiter);

// ─── Body Parsing ──────────────────────────────────────────────
app.use(express.urlencoded({ extended: true }));
app.use(express.json({ limit: '10mb' }));

// ─── Request Logging ───────────────────────────────────────────
app.use(morgan('combined', {
    stream: { write: (msg) => logger.info(msg.trim()) }
}));

// ─── Routes ────────────────────────────────────────────────────
MovieRoutes(app);
theatreRoutes(app);
authRoutes(app);
userRoutes(app);
bookingRoutes(app);
showRoutes(app);
paymentRoutes(app);

app.get('/', (req, res) => {
    res.json({ success: true, message: 'Movie Booking API is running' });
});

// ─── 404 Handler ───────────────────────────────────────────────
app.use((req, res) => {
    res.status(404).json(errorResponse(`Route ${req.method} ${req.url} not found`));
});

// ─── Global Error Handler ──────────────────────────────────────
app.use((err, req, res, next) => {
    logger.error('Unhandled error:', err);
    res.status(err.code || 500).json(errorResponse(
        process.env.NODE_ENV === 'production' ? 'Internal Server Error' : err.message,
        'Something went wrong'
    ));
});

// ─── Start Server (DB first, then listen) ──────────────────────
const startServer = async () => {
    try {
        const dbUrl = process.env.NODE_ENV === 'production'
            ? process.env.PROD_DB_URL
            : process.env.DB_URL;
// changing lines --------------
console.log("ENV:", process.env.NODE_ENV);
console.log("DB_URL:", process.env.DB_URL);
console.log("PROD_DB_URL:", process.env.PROD_DB_URL);
console.log("FINAL DB URL:", dbUrl);
// ------------------
        await mongoose.connect(dbUrl);
        logger.info('Connected to MongoDB');

        const port = process.env.PORT || 3000;
        
        // ─── Socket.io Initialization ─────────────────────────────────
        const server = http.createServer(app);
        const io = new Server(server, {
            cors: {
                origin: process.env.FRONTEND_URL || 'http://localhost:5173',
                credentials: true
            }
        });
        
        app.set('io', io);
        
        io.on('connection', (socket) => {
            logger.info(`User connected to socket: ${socket.id}`);
            
            socket.on('joinShow', (showId) => {
                socket.join(`show:${showId}`);
                logger.info(`Socket ${socket.id} joined show:${showId}`);
            });
        
            socket.on('disconnect', () => {
                logger.info(`User disconnected from socket: ${socket.id}`);
            });
        });

        server.listen(port, () => {
            logger.info(`Server running on port ${port}`);
        });
    } catch (err) {
        logger.error('Failed to start server:', err);
        process.exit(1);
    }
};

startServer();
