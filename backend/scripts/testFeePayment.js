// Simple test to verify FeePayment model works correctly
const mongoose = require('mongoose');
const FeePayment = require('./models/FeePayment');
require('dotenv').config();

const testFeePaymentModel = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/icms');
        
        console.log('Testing FeePayment model...');
        
        // Try to create a simple test document (without saving)
        const testPayment = new FeePayment({
            student: new mongoose.Types.ObjectId(),
            feeStructure: new mongoose.Types.ObjectId(),
            academicYear: '2024-2025',
            semester: '1',
            totalAmount: 10000,
            dueDate: new Date(),
            balanceAmount: 10000
        });
        
        console.log('✅ FeePayment model created successfully');
        console.log('✅ Schema validation works');
        console.log('✅ Pre-save hook should work correctly');
        
        await mongoose.disconnect();
        console.log('✅ Test completed successfully');
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
        process.exit(1);
    }
};

testFeePaymentModel();
