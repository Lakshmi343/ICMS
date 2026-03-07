const mongoose = require('mongoose');

const hostelFacilitySchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Facility name is required'],
        trim: true
    },
    type: {
        type: String,
        required: [true, 'Facility type is required'],
        enum: ['Common Area', 'Study Room', 'Kitchen', 'Bathroom', 'Recreation', 'Sports', 'Medical', 'Other']
    },
    description: {
        type: String,
        trim: true
    },
    location: {
        type: String,
        trim: true
    },
    capacity: {
        type: Number,
        min: [1, 'Capacity must be at least 1']
    },
    available: {
        type: Boolean,
        default: true
    },
    maintenanceStatus: {
        type: String,
        enum: ['Working', 'Under Maintenance', 'Out of Order'],
        default: 'Working'
    },
    lastMaintenanceDate: {
        type: Date
    },
    images: [{
        type: String,
        trim: true
    }],
    rules: {
        type: String,
        trim: true
    },
    isActive: {
        type: Boolean,
        default: true
    },
    addedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

// Indexes for efficient querying
hostelFacilitySchema.index({ type: 1, isActive: 1 });
hostelFacilitySchema.index({ location: 1 });
hostelFacilitySchema.index({ maintenanceStatus: 1 });

module.exports = mongoose.model('HostelFacility', hostelFacilitySchema);
