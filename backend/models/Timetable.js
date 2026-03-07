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
        required: true
    },
    year: {
        type: Number,
        required: true
    },
    semester: {
        type: String,
        required: true
    },
    type: {
        type: String,
        enum: ['Regular', 'Special'],
        default: 'Regular'
    },
    schedule: [{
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
            required: true
        },
        endTime: {
            type: String, // format "HH:mm"
            required: true
        },
        subject: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Subject'
        },
        teacher: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        room: {
            type: String
        }
    }],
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

// Ensure a single timetable per class/type
timetableSchema.index({ department: 1, course: 1, year: 1, semester: 1, type: 1 }, { unique: true });

module.exports = mongoose.model('Timetable', timetableSchema);
