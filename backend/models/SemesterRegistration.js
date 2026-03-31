const mongoose = require('mongoose');

const semesterRegistrationSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    currentSemester: {
        type: String,
        required: true
    },
    currentYear: {
        type: Number,
        required: true
    },
    requestedSemester: {
        type: String,
        required: true
    },
    requestedYear: {
        type: Number,
        required: true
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
    status: {
        type: String,
        enum: ['Pending', 'Teacher_Reviewed', 'HOD_Approved', 'HOD_Rejected', 'Completed'],
        default: 'Pending'
    },
    teacherComments: {
        type: String,
        default: ''
    },
    hodComments: {
        type: String,
        default: ''
    },
    requestedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    teacherReviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    hodApprovedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    teacherReviewedAt: {
        type: Date
    },
    hodApprovedAt: {
        type: Date
    },
    completedAt: {
        type: Date
    },
    documents: [{
        name: String,
        url: String,
        type: {
            type: String,
            enum: ['Marksheet', 'FeeReceipt', 'IDCard', 'Other']
        },
        uploadedAt: {
            type: Date,
            default: Date.now
        }
    }],
    rejectionReason: {
        type: String
    }
}, {
    timestamps: true
});

// Indexes for better performance
semesterRegistrationSchema.index({ student: 1, status: 1 });
semesterRegistrationSchema.index({ status: 1, createdAt: -1 });
semesterRegistrationSchema.index({ department: 1, status: 1 });

module.exports = mongoose.model('SemesterRegistration', semesterRegistrationSchema);
