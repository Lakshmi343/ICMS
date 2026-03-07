const mongoose = require('mongoose');

const studentFeedbackSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    teacher: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    subject: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Subject'
    },
    department: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Department'
    },
    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course'
    },
    year: {
        type: Number
    },
    semester: {
        type: String
    },
    rating: {
        type: Number,
        min: 1,
        max: 5,
        required: true
    },
    comments: {
        type: String,
        trim: true
    },
    feedbackType: {
        type: String,
        enum: ['Academic', 'Infrastructure', 'General'],
        default: 'Academic'
    },
    status: {
        type: String,
        enum: ['Anonymous', 'Visible'],
        default: 'Visible'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('StudentFeedback', studentFeedbackSchema);
