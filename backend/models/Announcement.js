const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Title is required'],
        trim: true
    },
    content: {
        type: String,
        required: [true, 'Content is required'],
        trim: true
    },
    type: {
        type: String,
        enum: ['General', 'Academic', 'Placement', 'Hostel', 'Event'],
        default: 'General'
    },
    targetAudience: {
        department: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Department' }],
        year: [{ type: Number }], // 1, 2, 3, 4
        course: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],
        all: { type: Boolean, default: true } // If true, visible to everyone
    },
    postedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Announcement', announcementSchema);
