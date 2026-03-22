const logger = require('../utils/logger');

// In-memory lock storage
const locks = new Map();

const lockSeats = async (showId, userId, noOfSeats) => {
    const lockKey = `lock:show:${showId}:user:${userId}`;
    locks.set(lockKey, {
        noOfSeats: parseInt(noOfSeats, 10),
        expiry: Date.now() + 300 * 1000 // 5 minutes
    });
    logger.info(`Locked ${noOfSeats} seats for show ${showId} by user ${userId} (In-Memory)`);
    return true;
};

const unlockSeats = async (showId, userId) => {
    const lockKey = `lock:show:${showId}:user:${userId}`;
    locks.delete(lockKey);
    logger.info(`Unlocked seats for show ${showId} by user ${userId} (In-Memory)`);
};

const getLockedSeatsCount = async (showId) => {
    let totalLocked = 0;
    const now = Date.now();
    const prefix = `lock:show:${showId}:user:`;

    for (const [key, lock] of locks.entries()) {
        if (key.startsWith(prefix)) {
            if (now > lock.expiry) {
                locks.delete(key);
            } else {
                totalLocked += lock.noOfSeats;
            }
        }
    }
    return totalLocked;
};

module.exports = { lockSeats, unlockSeats, getLockedSeatsCount };
