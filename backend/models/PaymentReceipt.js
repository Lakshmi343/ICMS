const mongoose = require('mongoose');

const paymentReceiptSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    feePayment: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'FeePayment',
        required: true
    },
    amount: {
        type: Number,
        required: true
    },
    paymentMethod: {
        type: String,
        enum: ['Online', 'Offline', 'Cash', 'Cheque', 'Bank Transfer'],
        required: true
    },
    transactionId: {
        type: String,
        required: true
    },
    orderId: {
        type: String
    },
    status: {
        type: String,
        enum: ['Success', 'Failed', 'Pending'],
        default: 'Success'
    },
    receiptNumber: {
        type: String,
        required: true,
        unique: true
    },
    description: {
        type: String,
        required: true
    },
    generatedAt: {
        type: Date,
        default: Date.now
    },
    downloadedAt: {
        type: Date
    }
}, {
    timestamps: true
});

paymentReceiptSchema.index({ student: 1, generatedAt: -1 });
paymentReceiptSchema.index({ receiptNumber: 1 });

module.exports = mongoose.model('PaymentReceipt', paymentReceiptSchema);
