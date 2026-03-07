const mongoose = require('mongoose');
const User = require('./models/User');
const FeePayment = require('./models/FeePayment');
const FeeStructure = require('./models/FeeStructure');
require('dotenv').config();

// Check specific student "one@gmail.com"
async function checkStudentOne() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('=== CHECKING STUDENT "one@gmail.com" ===\n');

        // Find the student
        const student = await User.findOne({ email: 'one@gmail.com' })
            .populate('department course degree')
            .populate({
                path: 'course',
                populate: {
                    path: 'degreeType'
                }
            });

        if (!student) {
            console.log('❌ Student "one@gmail.com" not found');
            return;
        }

        console.log('✅ Student Found:');
        console.log('   Name:', student.name);
        console.log('   Email:', student.email);
        console.log('   Role:', student.role);
        console.log('   Status:', student.status);
        console.log('   Degree:', student.degree?.name || 'Not set');
        console.log('   Degree Type (from course):', student.course?.degreeType?.name || 'Not set');
        console.log('   Department:', student.department?.name || 'Not set');
        console.log('   Course:', student.course?.name || 'Not set');
        console.log('   Year:', student.year || 'Not set');
        console.log('   Semester:', student.semester || 'Not set');

        // Check fee payments
        const feePayments = await FeePayment.find({ student: student._id })
            .populate('feeStructure')
            .populate({
                path: 'feeStructure',
                populate: {
                    path: 'degreeType department course'
                }
            });

        console.log('\n📊 Fee Payments:', feePayments.length);
        feePayments.forEach((payment, index) => {
            console.log(`   Payment ${index + 1}:`);
            console.log(`     Structure: ${payment.feeStructure?.name || 'N/A'}`);
            console.log(`     Academic Year: ${payment.academicYear}`);
            console.log(`     Semester: ${payment.semester}`);
            console.log(`     Total: ₹${payment.totalAmount?.toLocaleString() || 0}`);
            console.log(`     Paid: ₹${payment.paidAmount?.toLocaleString() || 0}`);
            console.log(`     Balance: ₹${payment.balanceAmount?.toLocaleString() || 0}`);
            console.log(`     Status: ${payment.paymentStatus}`);
            console.log(`     Due Date: ${payment.dueDate ? new Date(payment.dueDate).toLocaleDateString() : 'Not set'}`);
        });

        // Check what the API should return
        console.log('\n🔍 API Response Simulation:');
        
        // Simulate the getMyFees API response
        const matchingFeeStructures = await FeeStructure.find({
            degreeType: student.course?.degreeType?._id || student.degree?._id,
            department: student.department?._id,
            course: student.course?._id,
            year: student.year,
            semester: student.semester,
            isActive: true
        }).populate('degreeType department course', 'name');

        console.log('   Matching Fee Structures:', matchingFeeStructures.length);
        matchingFeeStructures.forEach((fs, index) => {
            console.log(`     Structure ${index + 1}: ${fs.name}`);
            console.log(`       Degree: ${fs.degreeType?.name}`);
            console.log(`       Dept: ${fs.department?.name}`);
            console.log(`       Course: ${fs.course?.name}`);
            console.log(`       Year: ${fs.year}, Sem: ${fs.semester}`);
        });

        // Simulate studentInfo response
        const studentInfo = {
            degreeType: student.course?.degreeType?.name || student.degree?.name || 'N/A',
            department: student.department?.name,
            course: student.course?.name,
            year: student.year,
            semester: student.semester
        };

        console.log('\n📋 Student Info that should be sent to frontend:');
        console.log(JSON.stringify(studentInfo, null, 2));

        // Check for potential issues
        console.log('\n⚠️  Potential Issues:');
        if (!student.degree && !student.course?.degreeType) {
            console.log('   ❌ Student has no degree type set');
        }
        if (!student.department) {
            console.log('   ❌ Student has no department set');
        }
        if (!student.course) {
            console.log('   ❌ Student has no course set');
        }
        if (!student.year) {
            console.log('   ❌ Student has no year set');
        }
        if (!student.semester) {
            console.log('   ❌ Student has no semester set');
        }

        if (feePayments.length === 0) {
            console.log('   ❌ No fee payments found for this student');
        }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await mongoose.disconnect();
    }
}

checkStudentOne();
