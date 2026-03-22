const logger = require('./logger');

const memoryCache = new Map();
let cacheEnabled = true;

const DEFAULT_TTL = 300; // 5 minutes

const cache = {
    async get(key) {
        if (!cacheEnabled) return null;
        const entry = memoryCache.get(key);
        if (!entry) return null;
        
        if (Date.now() > entry.expiry) {
            memoryCache.delete(key);
            return null;
        }
        return entry.value;
    },

    async set(key, value, ttl = DEFAULT_TTL) {
        if (!cacheEnabled) return;
        memoryCache.set(key, {
            value,
            expiry: Date.now() + (ttl * 1000)
        });
    },

    async del(pattern) {
        if (!cacheEnabled) return;
        // Simple pattern match for keys (e.g. "movies:*")
        const regex = new RegExp('^' + pattern.replace('*', '.*') + '$');
        for (const key of memoryCache.keys()) {
            if (regex.test(key)) {
                memoryCache.delete(key);
            }
        }
    },

    isEnabled() {
        return cacheEnabled;
    },
    getClient() {
        return null; // No redis client
    }
};

module.exports = cache;
