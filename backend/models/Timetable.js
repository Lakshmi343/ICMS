const mongoose = require('mongoose');

const timetableSchema = new mongoose.Schema({
    department: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Department',
        required: true
    },
    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
        required: false // Optional for teacher-centric views
    },
    teacher: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true // Required for both teacher and class views
    },
    subject: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Subject',
        required: false
    },
    year: {
        type: Number,
        required: true
    },
    semester: {
        type: String,
        required: true
    },
    day: {
        type: String,
        enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        required: true
    },
    period: {
        type: Number,
        enum: [1, 2, 3, 4, 5, 6],
        required: true
    },
    startTime: {
        type: String, // format "HH:mm"
        required: false
    },
    endTime: {
        type: String, // format "HH:mm"
        required: false
    },
    room: {
        type: String
    },
    type: {
        type: String,
        enum: ['Regular', 'Special'],
        default: 'Regular'
    },
    isActive: {
        type: Boolean,
        default: true
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, {
    timestamps: true
});

// Ensure a single assignment per teacher/period OR per class/period
// We'll use a more flexible index for now to resolve existing conflicts
timetableSchema.index({ department: 1, teacher: 1, year: 1, semester: 1, day: 1, period: 1, type: 1 }, { unique: true });

module.exports = mongoose.model('Timetable', timetableSchema);
