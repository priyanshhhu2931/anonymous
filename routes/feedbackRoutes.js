const express = require('express');
const router = express.Router();
const feedbackController = require('../controllers/feedbackController');

// @route   POST /api/feedback
// @desc    Submit anonymous feedback
// @access  Public
router.post('/', feedbackController.submitFeedback);

// @route   GET /api/feedback/stats
// @desc    Get feedback statistics
// @access  Public
router.get('/stats', feedbackController.getFeedbackStats);

// @route   GET /api/feedback/:userId
// @desc    Get all feedback for a specific user
// @access  Public
router.get('/:userId', feedbackController.getUserFeedback);

// @route   GET /api/feedback
// @desc    Get all feedback (admin)
// @access  Public
router.get('/', feedbackController.getAllFeedback);

// @route   PATCH /api/feedback/:id/read
// @desc    Mark feedback as read
// @access  Private
router.patch('/:id/read', feedbackController.markAsRead);

// @route   DELETE /api/feedback/:id
// @desc    Delete feedback
// @access  Private
router.delete('/:id', feedbackController.deleteFeedback);

module.exports = router;
