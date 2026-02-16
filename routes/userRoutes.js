const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

// @route   GET /api/users
// @desc    Get all users with pagination and search
// @access  Public
router.get('/', userController.getAllUsers);

// @route   GET /api/users/:id
// @desc    Get a single user by ID
// @access  Public
router.get('/:id', userController.getUserById);

// @route   PUT /api/users/:id
// @desc    Update user profile
// @access  Private
router.put('/:id', userController.updateUser);

// @route   DELETE /api/users/:id
// @desc    Delete user
// @access  Private
router.delete('/:id', userController.deleteUser);

// @route   GET /api/users/:id/stats
// @desc    Get user statistics
// @access  Public
router.get('/:id/stats', userController.getUserStats);

module.exports = router;
