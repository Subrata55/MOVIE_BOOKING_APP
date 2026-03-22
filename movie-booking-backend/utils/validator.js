/**
 * Centralized Joi validation middleware factory.
 * Usage: validate(schema) where schema = { body?, params?, query? }
 */
const validate = (schema) => (req, res, next) => {
    const targets = {};
    if (schema.body) targets.body = { schema: schema.body, data: req.body };
    if (schema.params) targets.params = { schema: schema.params, data: req.params };
    if (schema.query) targets.query = { schema: schema.query, data: req.query };

    const allErrors = [];

    for (const [key, { schema: s, data }] of Object.entries(targets)) {
        const { error, value } = s.validate(data, { abortEarly: false, stripUnknown: true });
        if (error) {
            error.details.forEach(d => {
                allErrors.push({ field: d.path.join('.'), message: d.message, source: key });
            });
        } else {
            req[key] = value; // replace with sanitized/validated values
        }
    }

    if (allErrors.length > 0) {
        return res.status(400).json({
            success: false,
            data: null,
            message: 'Validation failed',
            error: allErrors,
            meta: null
        });
    }

    next();
};

module.exports = validate;
