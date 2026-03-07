const mongoose = require('mongoose');
const User = require('./models/User');
const FeeStructure = require('./models/FeeStructure');
const FeePayment = require('./models/FeePayment');
require('dotenv').config();

// Test script to verify fee matching logic
async function testFeeMatching() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        // Find a test student
        const student = await User.findOne({ role: 'Student' })
            .populate('department', 'name')
            .populate('course', 'name')
            .populate('degree', 'name')
            .populate({
                path: 'course',
                populate: {
                    path: 'degreeType'
                }
            });

        if (!student) {
            console.log('No student found in database');
            return;
        }

        console.log('\n=== STUDENT PROFILE ===');
        console.log('Student ID:', student._id);
        console.log('Name:', student.name);
        console.log('Degree:', student.degree);
        console.log('Degree Type (from course):', student.course?.degreeType);
        console.log('Department:', student.department);
        console.log('Course:', student.course);
        console.log('Year:', student.year);
        console.log('Semester:', student.semester);

        // Find matching fee structures
        const matchingFeeStructures = await FeeStructure.find({
            degreeType: student.course?.degreeType?._id || student.degree?._id,
            department: student.department?._id,
            course: student.course?._id,
            year: student.year,
            semester: student.semester,
            isActive: true
        }).populate('degreeType department course', 'name');

        console.log('\n=== MATCHING FEE STRUCTURES ===');
        console.log('Found:', matchingFeeStructures.length);

        matchingFeeStructures.forEach((fs, index) => {
            console.log(`\nStructure ${index + 1}:`);
            console.log('  Name:', fs.name);
            console.log('  Degree Type:', fs.degreeType?.name);
            console.log('  Department:', fs.department?.name);
            console.log('  Course:', fs.course?.name);
            console.log('  Year:', fs.year);
            console.log('  Semester:', fs.semester);
            console.log('  Total Amount:', fs.totalAmount);
        });

        // Find fee payments for this student
        const feePayments = await FeePayment.find({ student: student._id })
            .populate('feeStructure', 'name degreeType department course year semester')
            .populate('student', 'name');

        console.log('\n=== STUDENT FEE PAYMENTS ===');
        console.log('Found:', feePayments.length);

        feePayments.forEach((payment, index) => {
            console.log(`\nPayment ${index + 1}:`);
            console.log('  Structure:', payment.feeStructure?.name);
            console.log('  Academic Year:', payment.academicYear);
            console.log('  Semester:', payment.semester);
            console.log('  Total Amount:', payment.totalAmount);
            console.log('  Paid Amount:', payment.paidAmount);
            console.log('  Balance:', payment.balanceAmount);
            console.log('  Status:', payment.paymentStatus);
        });

        // Show all available fee structures for comparison
        const allFeeStructures = await FeeStructure.find({ isActive: true })
            .populate('degreeType department course', 'name')
            .limit(10);

        console.log('\n=== ALL AVAILABLE FEE STRUCTURES (First 10) ===');
        allFeeStructures.forEach((fs, index) => {
            console.log(`${index + 1}. ${fs.name}`);
            console.log(`   Degree: ${fs.degreeType?.name}`);
            console.log(`   Dept: ${fs.department?.name}`);
            console.log(`   Course: ${fs.course?.name}`);
            console.log(`   Year: ${fs.year}, Sem: ${fs.semester}`);
        });

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await mongoose.disconnect();
    }
}

testFeeMatching();
