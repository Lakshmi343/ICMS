const mongoose = require('mongoose');

const feePaymentSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    feeStructure: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'FeeStructure',
        required: true
    },
    academicYear: {
        type: String,
        required: true
    },
    semester: {
        type: String,
        required: true
    },
    totalAmount: {
        type: Number,
        required: true,
        min: 0
    },
    paidAmount: {
        type: Number,
        default: 0,
        min: 0
    },
    balanceAmount: {
        type: Number,
        default: 0,
        min: 0
    },
    dueDate: {
        type: Date,
        required: true
    },
    paymentStatus: {
        type: String,
        enum: ['unpaid', 'partial', 'paid', 'overdue'],
        default: 'unpaid'
    },
    lateFeeApplied: {
        type: Number,
        default: 0,
        min: 0
    },
    payments: [{
        amount: {
            type: Number,
            required: true,
            min: 0
        },
        paymentDate: {
            type: Date,
            default: Date.now
        },
        paymentMethod: {
            type: String,
            enum: ['cash', 'online', 'cheque', 'dd', 'other'],
            required: true
        },
        transactionId: {
            type: String,
            trim: true
        },
        receiptNumber: {
            type: String,
            required: true
        },
        paidBy: {
            type: String,
            trim: true
        },
        collectedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        remarks: {
            type: String,
            trim: true
        }
    }],
    concessions: [{
        type: {
            type: String,
            enum: ['scholarship', 'discount', 'waiver'],
            required: true
        },
        amount: {
            type: Number,
            required: true,
            min: 0
        },
        reason: {
            type: String,
            required: true
        },
        approvedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        approvedDate: {
            type: Date,
            default: Date.now
        }
    }],
    lastReminderDate: {
        type: Date
    },
    reminderCount: {
        type: Number,
        default: 0
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

// Calculate balance and update status
feePaymentSchema.pre('save', function (next) {
    this.balanceAmount = this.totalAmount - this.paidAmount - this.concessions.reduce((total, concession) => total + concession.amount, 0);

    // Update payment status
    if (this.balanceAmount <= 0) {
        this.paymentStatus = 'paid';
    } else if (this.paidAmount > 0) {
        this.paymentStatus = 'partial';
    } else if (new Date() > this.dueDate) {
        this.paymentStatus = 'overdue';
    } else {
        this.paymentStatus = 'unpaid';
    }

    next();
});

// Indexes for efficient querying
// Unique per student + fee structure (allows multiple fee structures in same semester)
feePaymentSchema.index({ student: 1, feeStructure: 1 }, { unique: true });
feePaymentSchema.index({ student: 1, academicYear: 1, semester: 1 }); // For dashboard queries
feePaymentSchema.index({ paymentStatus: 1 });
feePaymentSchema.index({ dueDate: 1 });
feePaymentSchema.index({ feeStructure: 1 });

module.exports = mongoose.model('FeePayment', feePaymentSchema);
