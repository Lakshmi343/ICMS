const mongoose = require('mongoose');

const hostelMenuSchema = new mongoose.Schema({
    day: {
        type: String,
        required: [true, 'Day is required'],
        enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        unique: true
    },
    breakfast: {
        type: String,
        required: [true, 'Breakfast menu is required'],
        trim: true
    },
    lunch: {
        type: String,
        required: [true, 'Lunch menu is required'],
        trim: true
    },
    dinner: {
        type: String,
        required: [true, 'Dinner menu is required'],
        trim: true
    },
    snacks: {
        type: String,
        trim: true
    },
    isActive: {
        type: Boolean,
        default: true
    },
    updatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

// Index for efficient querying
hostelMenuSchema.index({ day: 1 });

module.exports = mongoose.model('HostelMenu', hostelMenuSchema);
