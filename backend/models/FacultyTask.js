const mongoose = require('mongoose');

const facultyTaskSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Task title is required'],
        trim: true
    },
    description: {
        type: String,
        trim: true
    },
    assignedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true // Usually HOD
    },
    assignedTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true // Teacher
    },
    department: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Department',
        required: true
    },
    dueDate: {
        type: Date,
        required: true
    },
    status: {
        type: String,
        enum: ['Pending', 'Submitted', 'Completed', 'Rejected'],
        default: 'Pending'
    },
    submission: {
        content: { type: String },
        fileUrl: { type: String },
        fileName: { type: String },
        submittedAt: { type: Date }
    },
    attachment: {
        fileUrl: { type: String },
        fileName: { type: String }
    },
    feedback: {
        type: String
    }
}, {
    timestamps: true
});

facultyTaskSchema.index({ assignedTo: 1, status: 1 });
facultyTaskSchema.index({ assignedBy: 1 });

module.exports = mongoose.model('FacultyTask', facultyTaskSchema);
