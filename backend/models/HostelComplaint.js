const mongoose = require('mongoose');

const hostelComplaintSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Student is required']
    },
    category: {
        type: String,
        required: [true, 'Category is required'],
        enum: ['Food', 'Room', 'Cleanliness', 'Facilities', 'Other']
    },
    title: {
        type: String,
        required: [true, 'Title is required'],
        trim: true,
        maxlength: [100, 'Title cannot exceed 100 characters']
    },
    description: {
        type: String,
        required: [true, 'Description is required'],
        trim: true,
        maxlength: [500, 'Description cannot exceed 500 characters']
    },
    roomNumber: {
        type: String,
        trim: true
    },
    status: {
        type: String,
        required: [true, 'Status is required'],
        enum: ['Pending', 'In Progress', 'Resolved', 'Rejected'],
        default: 'Pending'
    },
    priority: {
        type: String,
        required: [true, 'Priority is required'],
        enum: ['Low', 'Medium', 'High'],
        default: 'Medium'
    },
    adminNotes: {
        type: String,
        trim: true,
        maxlength: [300, 'Admin notes cannot exceed 300 characters']
    },
    resolvedAt: {
        type: Date
    },
    resolvedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, {
    timestamps: true
});

// Index for efficient querying
hostelComplaintSchema.index({ student: 1 });
hostelComplaintSchema.index({ category: 1 });
hostelComplaintSchema.index({ status: 1 });
hostelComplaintSchema.index({ priority: 1 });
hostelComplaintSchema.index({ createdAt: -1 });

module.exports = mongoose.model('HostelComplaint', hostelComplaintSchema);
