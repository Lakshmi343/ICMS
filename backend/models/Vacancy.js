const mongoose = require('mongoose');

const vacancySchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Job title is required'],
        trim: true
    },
    company: {
        type: String,
        required: [true, 'Company name is required'],
        trim: true
    },
    location: {
        type: String,
        required: [true, 'Location is required'],
        trim: true
    },
    jobType: {
        type: String,
        enum: ['Full Time', 'Part Time', 'Internship', 'Contract'],
        default: 'Full Time'
    },
    description: {
        type: String,
        required: [true, 'Job description is required']
    },
    requirements: {
        type: [String],
        default: []
    },
    salaryRange: {
        type: String,
        trim: true
    },
    eligibility: {
        department: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Department' }],
        year: [{ type: Number }], // 1, 2, 3, 4
        minCGPA: { type: Number, default: 0 }
    },
    deadline: {
        type: Date,
        required: [true, 'Application deadline is required']
    },
    applyLink: {
        type: String,
        trim: true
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

module.exports = mongoose.model('Vacancy', vacancySchema);
