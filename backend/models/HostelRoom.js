const mongoose = require('mongoose');

const hostelRoomSchema = new mongoose.Schema({
    roomNumber: {
        type: String,
        required: [true, 'Please add a room number'],
        unique: true,
        trim: true
    },
    block: {
        type: String,
        required: [true, 'Please add a block name'],
        trim: true
    },
    floor: {
        type: Number,
        required: [true, 'Please add a floor number']
    },
    type: {
        type: String,
        enum: ['Single', 'Double', 'Triple', 'Dormitory'],
        default: 'Double'
    },
    capacity: {
        type: Number,
        required: [true, 'Please add capacity']
    },
    occupancy: {
        type: Number,
        default: 0
    },
    currentOccupants: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    status: {
        type: String,
        enum: ['Available', 'Occupied', 'Maintenance'],
        default: 'Available'
    },
    facilities: [{
        type: String
    }],
    pricePerSemester: {
        type: Number,
        required: [true, 'Please add price per semester']
    },
    images: [{
        type: String
    }],
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

// Middleware to update status based on occupancy
hostelRoomSchema.pre('save', function (next) {
    if (this.occupancy >= this.capacity) {
        this.status = 'Occupied';
    } else if (this.status === 'Occupied' && this.occupancy < this.capacity) {
        this.status = 'Available';
    }
    next();
});

module.exports = mongoose.model('HostelRoom', hostelRoomSchema);
