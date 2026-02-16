const config = require('../config/config');

// Not Found Handler
exports.notFound = (req, res, next) => {
    const error = new Error(`Not Found - ${req.originalUrl}`);
    res.status(404);
    next(error);
};

// Global Error Handler
exports.errorHandler = (err, req, res, next) => {
    // Set status code
    const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
    res.status(statusCode);

    // Log error in development
    if (config.NODE_ENV === 'development') {
        console.error('Error:', err);
    }

    // Send error response
    res.json({
        success: false,
        message: err.message,
        stack: config.NODE_ENV === 'development' ? err.stack : undefined,
        errors: err.errors || undefined
    });
};

// Async Handler - Wrapper to catch async errors
exports.asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};

// Validation Error Handler
exports.validationErrorHandler = (err, req, res, next) => {
    if (err.name === 'ValidationError') {
        const errors = Object.values(err.errors).map(error => ({
            field: error.path,
            message: error.message
        }));

        return res.status(400).json({
            success: false,
            message: 'Validation Error',
            errors
        });
    }
    next(err);
};

// MongoDB Duplicate Key Error Handler
exports.duplicateKeyErrorHandler = (err, req, res, next) => {
    if (err.code === 11000) {
        const field = Object.keys(err.keyPattern)[0];
        return res.status(400).json({
            success: false,
            message: `${field} already exists`
        });
    }
    next(err);
};

// Cast Error Handler (Invalid MongoDB ObjectId)
exports.castErrorHandler = (err, req, res, next) => {
    if (err.name === 'CastError') {
        return res.status(400).json({
            success: false,
            message: `Invalid ${err.path}: ${err.value}`
        });
    }
    next(err);
};
