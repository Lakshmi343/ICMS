const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Course name is required'], 
        trim: true
    },
    code: {
        type: String,
        required: [true, 'Course code is required'], 
        uppercase: true,
        trim: true
    },
    department: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Department',
        required: true
    },
    degreeType: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'DegreeType',
        required: true
    },
    durationYears: {
        type: Number,
        required: true,
        min: 1
    },

    yearStructure: [{
        year: { type: Number, required: true },
        semesters: [{
            type: String,
            required: true // e.g., "Semester 1", "Semester 2"
        }]
    }],
    status: {
        type: String,
        enum: ['Active', 'Inactive'],
        default: 'Active'
    }
}, {
    timestamps: true
});


courseSchema.index({ code: 1 }, { unique: true });

module.exports = mongoose.model('Course', courseSchema);
