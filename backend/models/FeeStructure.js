const mongoose = require('mongoose');

const feeStructureSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Fee structure name is required'],
        trim: true
    },
    description: {
        type: String,
        trim: true
    },
    degreeType: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'DegreeType',
        required: true
    },
    department: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Department',
        required: true
    }],
    course: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
        required: true
    }],
    year: [{
        type: Number,
        required: true,
        min: 1,
        max: 4
    }],
    semester: {
        type: String,
        required: true
    },
    feeComponents: [{
        name: {
            type: String,
            required: true
        },
        amount: {
            type: Number,
            required: true,
            min: 0
        },
        isRefundable: {
            type: Boolean,
            default: false
        },
        description: {
            type: String,
            trim: true
        }
    }],
    totalAmount: {
        type: Number,
        required: false,
        min: 0
    },
    dueDate: {
        type: Date,
        required: true
    },
    lateFee: {
        type: Number,
        default: 0,
        min: 0
    },
    lateFeeType: {
        type: String,
        enum: ['fixed', 'percentage'],
        default: 'fixed'
    },
    academicYear: {
        type: String,
        required: true
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});


feeStructureSchema.pre('save', function (next) {
    if (this.feeComponents && this.feeComponents.length > 0) {
        this.totalAmount = this.feeComponents.reduce((total, component) => total + component.amount, 0);
    }
    next();
});


feeStructureSchema.index({ degreeType: 1, academicYear: 1, semester: 1 });
feeStructureSchema.index({ department: 1 });
feeStructureSchema.index({ course: 1 });
feeStructureSchema.index({ year: 1 });
feeStructureSchema.index({ isActive: 1 });
feeStructureSchema.index({ dueDate: 1 });

module.exports = mongoose.model('FeeStructure', feeStructureSchema);
