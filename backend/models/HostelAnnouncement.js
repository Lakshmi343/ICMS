const mongoose = require('mongoose');

const hostelAnnouncementSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Title is required'],
        trim: true,
        maxlength: [100, 'Title cannot exceed 100 characters']
    },
    message: {
        type: String,
        required: [true, 'Message is required'],
        trim: true,
        maxlength: [500, 'Message cannot exceed 500 characters']
    },
    type: {
        type: String,
        required: [true, 'Type is required'],
        enum: ['General', 'Food', 'Maintenance', 'Emergency', 'Holiday'],
        default: 'General'
    },
    priority: {
        type: String,
        required: [true, 'Priority is required'],
        enum: ['Low', 'Medium', 'High', 'Urgent'],
        default: 'Medium'
    },
    isActive: {
        type: Boolean,
        default: true
    },
    expiresAt: {
        type: Date,
        default: () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days from now
    },
    postedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

// Index for efficient querying
hostelAnnouncementSchema.index({ isActive: 1, expiresAt: 1 });
hostelAnnouncementSchema.index({ type: 1 });
hostelAnnouncementSchema.index({ priority: 1 });

// TTL index to automatically expire announcements
hostelAnnouncementSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('HostelAnnouncement', hostelAnnouncementSchema);
