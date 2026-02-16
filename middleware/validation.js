// Middleware to validate request body
exports.validateRequest = (schema) => {
    return (req, res, next) => {
        const { error } = schema.validate(req.body, {
            abortEarly: false,
            stripUnknown: true
        });

        if (error) {
            const errors = error.details.map(detail => ({
                field: detail.path.join('.'),
                message: detail.message
            }));

            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors
            });
        }

        next();
    };
};

// Sanitize input to prevent XSS
exports.sanitizeInput = (req, res, next) => {
    // Basic sanitization - remove HTML tags
    const sanitize = (obj) => {
        for (let key in obj) {
            if (typeof obj[key] === 'string') {
                obj[key] = obj[key].replace(/<[^>]*>/g, '');
            } else if (typeof obj[key] === 'object' && obj[key] !== null) {
                sanitize(obj[key]);
            }
        }
    };

    if (req.body) sanitize(req.body);
    if (req.query) sanitize(req.query);
    if (req.params) sanitize(req.params);

    next();
};

// Rate limiting helper
exports.createRateLimiter = (windowMs, max) => {
    const requests = new Map();

    return (req, res, next) => {
        const key = req.ip || req.connection.remoteAddress;
        const now = Date.now();

        if (!requests.has(key)) {
            requests.set(key, []);
        }

        const userRequests = requests.get(key).filter(time => now - time < windowMs);
        
        if (userRequests.length >= max) {
            return res.status(429).json({
                success: false,
                message: 'Too many requests, please try again later'
            });
        }

        userRequests.push(now);
        requests.set(key, userRequests);
        next();
    };
};
