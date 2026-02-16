const Feedback = require('../models/Feedback');
const User = require('../models/User');

// @desc    Submit anonymous feedback
// @route   POST /api/feedback
// @access  Public
exports.submitFeedback = async (req, res) => {
    try {
        const { recipientId, recipientName, text } = req.body;

        // Validation
        if (!recipientId || !text) {
            return res.status(400).json({ 
                success: false, 
                message: 'Please provide recipient and feedback text' 
            });
        }

        // Check if recipient exists
        const recipient = await User.findById(recipientId);
        if (!recipient) {
            return res.status(404).json({ 
                success: false, 
                message: 'Recipient user not found' 
            });
        }

        // Create new feedback
        const feedback = await Feedback.create({
            recipientId,
            recipientName: recipientName || recipient.name,
            text
        });

        res.status(201).json({
            success: true,
            message: 'Feedback submitted successfully',
            feedback: {
                id: feedback._id,
                recipientId: feedback.recipientId,
                text: feedback.text,
                createdAt: feedback.createdAt
            }
        });
    } catch (error) {
        console.error('Submit feedback error:', error);

        // Handle validation errors
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({
                success: false,
                message: messages[0]
            });
        }

        res.status(500).json({ 
            success: false, 
            message: 'Server error while submitting feedback' 
        });
    }
};

// @desc    Get all feedback for a specific user
// @route   GET /api/feedback/:userId
// @access  Public
exports.getUserFeedback = async (req, res) => {
    try {
        const { userId } = req.params;

        // Check if user exists
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ 
                success: false, 
                message: 'User not found' 
            });
        }

        // Get pagination parameters
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        // Get filter parameters
        const isRead = req.query.isRead;
        let filter = { recipientId: userId };
        
        if (isRead !== undefined) {
            filter.isRead = isRead === 'true';
        }

        // Get total count
        const total = await Feedback.countDocuments(filter);

        // Get all feedback for this user
        const feedbacks = await Feedback.find(filter)
            .sort({ createdAt: -1 })
            .limit(limit)
            .skip(skip);

        res.json({
            success: true,
            count: feedbacks.length,
            total,
            page,
            totalPages: Math.ceil(total / limit),
            feedbacks: feedbacks.map(fb => ({
                id: fb._id,
                text: fb.text,
                isRead: fb.isRead,
                createdAt: fb.createdAt
            }))
        });
    } catch (error) {
        console.error('Get feedback error:', error);

        // Handle invalid ObjectId
        if (error.kind === 'ObjectId') {
            return res.status(400).json({
                success: false,
                message: 'Invalid user ID'
            });
        }

        res.status(500).json({ 
            success: false, 
            message: 'Server error while fetching feedback' 
        });
    }
};

// @desc    Get all feedback (admin)
// @route   GET /api/feedback
// @access  Public
exports.getAllFeedback = async (req, res) => {
    try {
        // Get pagination parameters
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        // Get total count
        const total = await Feedback.countDocuments();

        // Get all feedback
        const feedbacks = await Feedback.find()
            .populate('recipientId', 'name email username')
            .sort({ createdAt: -1 })
            .limit(limit)
            .skip(skip);

        res.json({
            success: true,
            count: feedbacks.length,
            total,
            page,
            totalPages: Math.ceil(total / limit),
            feedbacks
        });
    } catch (error) {
        console.error('Get all feedback error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error while fetching feedback' 
        });
    }
};

// @desc    Mark feedback as read
// @route   PATCH /api/feedback/:id/read
// @access  Private
exports.markAsRead = async (req, res) => {
    try {
        const feedback = await Feedback.findById(req.params.id);

        if (!feedback) {
            return res.status(404).json({
                success: false,
                message: 'Feedback not found'
            });
        }

        await feedback.markAsRead();

        res.json({
            success: true,
            message: 'Feedback marked as read',
            feedback: {
                id: feedback._id,
                isRead: feedback.isRead
            }
        });
    } catch (error) {
        console.error('Mark as read error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while updating feedback'
        });
    }
};

// @desc    Delete feedback
// @route   DELETE /api/feedback/:id
// @access  Private
exports.deleteFeedback = async (req, res) => {
    try {
        const feedback = await Feedback.findById(req.params.id);

        if (!feedback) {
            return res.status(404).json({
                success: false,
                message: 'Feedback not found'
            });
        }

        await feedback.deleteOne();

        res.json({
            success: true,
            message: 'Feedback deleted successfully'
        });
    } catch (error) {
        console.error('Delete feedback error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while deleting feedback'
        });
    }
};

// @desc    Get feedback statistics
// @route   GET /api/feedback/stats
// @access  Public
exports.getFeedbackStats = async (req, res) => {
    try {
        const totalFeedback = await Feedback.countDocuments();
        const totalUsers = await User.countDocuments();
        const unreadFeedback = await Feedback.countDocuments({ isRead: false });

        // Get feedback per day for last 7 days
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const recentFeedback = await Feedback.countDocuments({
            createdAt: { $gte: sevenDaysAgo }
        });

        res.json({
            success: true,
            stats: {
                totalFeedback,
                totalUsers,
                unreadFeedback,
                readFeedback: totalFeedback - unreadFeedback,
                recentFeedback,
                averageFeedbackPerUser: totalUsers > 0 ? (totalFeedback / totalUsers).toFixed(2) : 0
            }
        });
    } catch (error) {
        console.error('Get feedback stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching stats'
        });
    }
};
