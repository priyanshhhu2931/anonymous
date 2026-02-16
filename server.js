const express = require('express');
const path = require('path');
const cors = require('cors');
const connectDB = require('./config/database');
const config = require('./config/config');

// Initialize Express app
const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

// Serve static files from public directory
app.use(express.static(path.join(__dirname, 'public')));

// Import routes
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/feedback', feedbackRoutes);

// HTML Routes - Serve pages
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.get('/give-feedback', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'give-feedback.html'));
});

app.get('/write-feedback', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'write-feedback.html'));
});

app.get('/view-feedback', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'view-feedback.html'));
});

// API documentation endpoint
app.get('/api', (req, res) => {
    res.json({
        success: true,
        message: 'Anonymous Feedback System API',
        version: '1.0.0',
        endpoints: {
            pages: {
                home: 'GET /',
                login: 'GET /login',
                giveFeedback: 'GET /give-feedback',
                writeFeedback: 'GET /write-feedback',
                viewFeedback: 'GET /view-feedback'
            },
            auth: {
                signup: 'POST /api/auth/signup',
                login: 'POST /api/auth/login',
                verify: 'GET /api/auth/verify'
            },
            users: {
                getAllUsers: 'GET /api/users',
                getUser: 'GET /api/users/:id',
                updateUser: 'PUT /api/users/:id',
                deleteUser: 'DELETE /api/users/:id',
                getUserStats: 'GET /api/users/:id/stats'
            },
            feedback: {
                submitFeedback: 'POST /api/feedback',
                getUserFeedback: 'GET /api/feedback/:userId',
                getAllFeedback: 'GET /api/feedback',
                markAsRead: 'PATCH /api/feedback/:id/read',
                deleteFeedback: 'DELETE /api/feedback/:id',
                getStats: 'GET /api/feedback/stats'
            }
        }
    });
});

// 404 handler for API routes only
app.use('/api/*', (req, res) => {
    res.status(404).json({
        success: false,
        message: 'API endpoint not found'
    });
});

// Catch-all route - redirect to home
app.get('*', (req, res) => {
    res.redirect('/');
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        success: false,
        message: 'Something went wrong!',
        error: config.NODE_ENV === 'development' ? err.message : undefined
    });
});

// Start server
const PORT = config.PORT;
app.listen(PORT, () => {
    console.log('='.repeat(60));
    console.log('🎭 ANONYMOUS FEEDBACK SYSTEM');
    console.log('='.repeat(60));
    console.log(`🚀 Server running in ${config.NODE_ENV} mode`);
    console.log(`📡 Application: http://localhost:${PORT}`);
    console.log(`🔌 API Endpoint: http://localhost:${PORT}/api`);
    console.log('='.repeat(60));
    console.log('📄 Pages:');
    console.log(`   Home:          http://localhost:${PORT}/`);
    console.log(`   Login/Signup:  http://localhost:${PORT}/login`);
    console.log(`   Give Feedback: http://localhost:${PORT}/give-feedback`);
    console.log(`   View Feedback: http://localhost:${PORT}/view-feedback`);
    console.log('='.repeat(60));
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
    console.error('❌ Unhandled Rejection:', err);
    process.exit(1);
});
