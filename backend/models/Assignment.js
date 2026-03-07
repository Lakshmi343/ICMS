const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    submittedAt: {
        type: Date,
        default: null
    },
    fileUrl: {
        type: String,
        default: ''
    },
    fileName: {
        type: String,
        default: ''
    },
    status: {
        type: String,
        enum: ['Pending', 'Submitted', 'Late', 'Graded', 'Missing'],
        default: 'Pending'
    },
    marksObtained: {
        type: Number,
        default: null
    },
    feedback: {
        type: String,
        default: ''
    },
    gradedAt: {
        type: Date,
        default: null
    }
});

const assignmentSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Title is required'],
        trim: true
    },
    description: {
        type: String,
        trim: true,
        default: ''
    },
    subject: {
        type: String,
        required: [true, 'Subject is required'],
        trim: true
    },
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
        required: true,
        min: 1,
        max: 4
    },
    semester: {
        type: String,
        required: true
    },
    dueDate: {
        type: Date,
        required: [true, 'Due date is required']
    },
    maxMarks: {
        type: Number,
        required: true,
        min: 1,
        default: 100
    },
    attachmentUrl: {
        type: String,
        default: ''
    },
    attachmentName: {
        type: String,
        default: ''
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    isActive: {
        type: Boolean,
        default: true
    },
    targetStudents: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    submissions: [submissionSchema]
}, {
    timestamps: true
});

assignmentSchema.index({ department: 1, course: 1, year: 1 });
assignmentSchema.index({ createdBy: 1 });
assignmentSchema.index({ dueDate: 1 });

module.exports = mongoose.model('Assignment', assignmentSchema);
