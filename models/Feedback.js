const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
    recipientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Please provide a recipient']
    },
    recipientName: {
        type: String,
        required: [true, 'Recipient name is required']
    },
    text: {
        type: String,
        required: [true, 'Please provide feedback text'],
        trim: true,
        minlength: [10, 'Feedback must be at least 10 characters'],
        maxlength: [1000, 'Feedback cannot exceed 1000 characters']
    },
    isRead: {
        type: Boolean,
        default: false
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Index for faster queries
feedbackSchema.index({ recipientId: 1, createdAt: -1 });

// Virtual for feedback age
feedbackSchema.virtual('age').get(function() {
    return Math.floor((Date.now() - this.createdAt) / (1000 * 60 * 60 * 24)); // Days
});

// Method to mark feedback as read
feedbackSchema.methods.markAsRead = async function() {
    this.isRead = true;
    return await this.save();
};

// Static method to get feedback count for user
feedbackSchema.statics.getFeedbackCount = async function(userId) {
    return await this.countDocuments({ recipientId: userId });
};

// Static method to get unread feedback count
feedbackSchema.statics.getUnreadCount = async function(userId) {
    return await this.countDocuments({ recipientId: userId, isRead: false });
};

module.exports = mongoose.model('Feedback', feedbackSchema);
