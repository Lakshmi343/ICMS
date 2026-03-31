const mongoose = require('mongoose');
const SemesterRegistration = require('./models/SemesterRegistration');
const FeePayment = require('./models/FeePayment');
const User = require('./models/User');

// Test the eligibility check
async function testEligibility() {
    try {
        console.log('Testing semester registration eligibility...');
        
        // Connect to database
        await mongoose.connect('mongodb://localhost:27017/icms');
        console.log('Connected to MongoDB');
        
        // Test with a sample student ID (replace with actual student ID)
        const testStudentId = '507f1f0f000000000000000f1'; // Replace with real student ID
        
        // Check pending fees
        const pendingFees = await FeePayment.find({
            student: testStudentId,
            balanceAmount: { $gt: 0 }
        });
        
        console.log('Pending fees found:', pendingFees.length);
        
        // Check existing requests
        const existingRequest = await SemesterRegistration.findOne({
            student: testStudentId,
            status: { $in: ['Pending', 'Teacher_Reviewed'] }
        });
        
        console.log('Existing request:', existingRequest);
        
        // Get student info
        const student = await User.findById(testStudentId);
        console.log('Student info:', student?.name, 'Year:', student?.year, 'Semester:', student?.semester);
        
        const canRegister = !pendingFees.length && !existingRequest;
        console.log('Can register:', canRegister);
        
        console.log('Test completed successfully!');
        
    } catch (error) {
        console.error('Test error:', error);
    } finally {
        await mongoose.disconnect();
    }
}

testEligibility();
