const mongoose = require('mongoose');
require('dotenv').config({ path: 'c:/Users/ADMIN/Desktop/ICMS/backend/.env' });
const User = require('c:/Users/ADMIN/Desktop/ICMS/backend/models/User');
const FeePayment = require('c:/Users/ADMIN/Desktop/ICMS/backend/models/FeePayment');

async function checkStatus() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const student = await User.findOne({ email: 'lakshminairkalleri@gmail.com' });
        if (!student) {
            console.log('Student not found');
            process.exit(0);
        }

        console.log('Student Info:', {
            name: student.name,
            feeStatus: student.feeStatus,
            servicesRestricted: student.servicesRestricted,
            restrictionReason: student.restrictionReason
        });

        const payments = await FeePayment.find({ student: student._id });
        console.log('Fee Payments:', payments.map(p => ({
            year: p.academicYear,
            sem: p.semester,
            total: p.totalAmount,
            paid: p.paidAmount,
            balance: p.balanceAmount,
            status: p.paymentStatus,
            dueDate: p.dueDate
        })));

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

checkStatus();
