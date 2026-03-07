const mongoose = require('mongoose');

const degreeTypeSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Degree name is required'], // e.g., "Postgraduate"
        unique: true,
        trim: true
    },
    code: {
        type: String,
        required: [true, 'Degree code is required'], // e.g., "PG"
        unique: true,
        uppercase: true,
        trim: true
    },
    description: {
        type: String,
        default: ''
    },
    status: {
        type: String,
        enum: ['Active', 'Inactive'],
        default: 'Active'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('DegreeType', degreeTypeSchema);
