const mongoose = require('mongoose');

const coursePlanSchema = new mongoose.Schema({
    subject: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Subject',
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
    year: {
        type: Number,
        required: true
    },
    semester: {
        type: String,
        required: true
    },
    title: {
        type: String,
        required: true,
        trim: true
    },
    planData: [{
        week: Number,
        topic: String,
        objective: String,
        methodology: String,
        outcome: String,
        status: {
            type: String,
            enum: ['Planned', 'In Progress', 'Completed'],
            default: 'Planned'
        }
    }],
    fileUrl: {
        type: String // Optional PDF upload
    },
    uploadedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('CoursePlan', coursePlanSchema);
