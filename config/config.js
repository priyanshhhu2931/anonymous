require('dotenv').config();

module.exports = {
    // Server Configuration
    PORT: process.env.PORT || 5000,
    NODE_ENV: process.env.NODE_ENV || 'development',

    // Database Configuration
    MONGODB_URI: process.env.MONGODB_URI,

    // JWT Configuration
    JWT_SECRET: process.env.JWT_SECRET || 'your_default_secret_key',
    JWT_EXPIRE: process.env.JWT_EXPIRE || '7d',

    // CORS Configuration
    FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:3000',

    // Pagination
    DEFAULT_PAGE_SIZE: 10,
    MAX_PAGE_SIZE: 100
};
