const mongoose = require('mongoose');
const connectDB = require('./config/database');
require('dotenv').config();
const User = require('./models/User');
const FeePayment = require('./models/FeePayment');
const { updateStudentFeeStatus } = require('./controllers/feePaymentController');

async function checkAndHealStatus() {
    try {
        await connectDB();
        const student = await User.findOne({ email: 'lakshminairkalleri@gmail.com' });
        if (!student) {
            console.log('Student not found');
            process.exit(0);
        }

        console.log('BEFORE_HEALING:', {
            feeStatus: student.feeStatus,
            servicesRestricted: student.servicesRestricted
        });

        // Run the new healing logic
        await updateStudentFeeStatus(student._id);

        const updatedStudent = await User.findById(student._id);
        console.log('AFTER_HEALING:', {
            feeStatus: updatedStudent.feeStatus,
            servicesRestricted: updatedStudent.servicesRestricted
        });

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

checkAndHealStatus();
