const mongoose = require('mongoose');
const User = require('./models/User');
const Department = require('./models/Department');
const DegreeType = require('./models/DegreeType');
const Course = require('./models/Course');
const FeeStructure = require('./models/FeeStructure');
const FeePayment = require('./models/FeePayment');
require('dotenv').config();

// Comprehensive validation script for fee system
async function validateFeeSystem() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('=== FEE SYSTEM VALIDATION ===\n');

        // 1. Validate Academic Data Structure
        console.log('1. VALIDATING ACADEMIC DATA STRUCTURE');
        console.log('=====================================');

        const departments = await Department.find({ status: 'Active' });
        const degreeTypes = await DegreeType.find({ status: 'Active' });
        const courses = await Course.find({ status: 'Active' }).populate('degreeType department');

        console.log(`✅ Departments: ${departments.length}`);
        console.log(`✅ Degree Types: ${degreeTypes.length}`);
        console.log(`✅ Courses: ${courses.length}`);

        // Check course relationships
        let validCourses = 0;
        for (const course of courses) {
            if (course.degreeType && course.department) {
                validCourses++;
            } else {
                console.log(`❌ Course ${course.name} missing degreeType or department`);
            }
        }
        console.log(`✅ Valid Courses: ${validCourses}/${courses.length}\n`);

        // 2. Validate Student Data
        console.log('2. VALIDATING STUDENT DATA');
        console.log('==========================');

        const students = await User.find({ role: 'Student', status: 'Active' })
            .populate('degree department course');

        console.log(`✅ Active Students: ${students.length}`);

        let validStudents = 0;
        const studentProfiles = [];

        for (const student of students) {
            const profile = {
                name: student.name,
                email: student.email,
                degree: student.degree?.name || 'MISSING',
                department: student.department?.name || 'MISSING',
                course: student.course?.name || 'MISSING',
                year: student.year || 'MISSING',
                semester: student.semester || 'MISSING'
            };

            if (student.degree && student.department && student.course && student.year && student.semester) {
                validStudents++;
                studentProfiles.push(profile);
            } else {
                console.log(`❌ Student ${student.name} has incomplete profile:`, profile);
            }
        }

        console.log(`✅ Valid Students: ${validStudents}/${students.length}\n`);

        // 3. Validate Fee Structures
        console.log('3. VALIDATING FEE STRUCTURES');
        console.log('===============================');

        const feeStructures = await FeeStructure.find({ isActive: true })
            .populate('degreeType department course', 'name code');

        console.log(`✅ Active Fee Structures: ${feeStructures.length}`);

        let validStructures = 0;
        for (const structure of feeStructures) {
            if (structure.degreeType && structure.department && structure.course && structure.year && structure.semester) {
                validStructures++;
                console.log(`✅ ${structure.name}: ${structure.degreeType?.name} - ${structure.department?.name} - ${structure.course?.name} - Year ${structure.year} - Sem ${structure.semester}`);
            } else {
                console.log(`❌ Fee structure ${structure.name} has incomplete data`);
            }
        }

        console.log(`✅ Valid Fee Structures: ${validStructures}/${feeStructures.length}\n`);

        // 4. Validate Fee Payments
        console.log('4. VALIDATING FEE PAYMENTS');
        console.log('============================');

        const feePayments = await FeePayment.find({})
            .populate('student feeStructure')
            .populate({
                path: 'feeStructure',
                populate: {
                    path: 'degreeType department course'
                }
            });

        console.log(`✅ Total Fee Payments: ${feePayments.length}`);

        let validPayments = 0;
        const paymentStats = {
            total: feePayments.length,
            paid: 0,
            unpaid: 0,
            partial: 0,
            overdue: 0
        };

        for (const payment of feePayments) {
            if (payment.student && payment.feeStructure) {
                validPayments++;
                paymentStats[payment.paymentStatus] = (paymentStats[payment.paymentStatus] || 0) + 1;
                
                // Check if payment matches student's academic profile
                const matches = 
                    payment.student.department?.toString() === payment.feeStructure.department?._id.toString() &&
                    payment.student.course?.toString() === payment.feeStructure.course?._id.toString() &&
                    payment.student.year === payment.feeStructure.year &&
                    payment.student.semester === payment.feeStructure.semester;

                if (!matches) {
                    console.log(`❌ Payment mismatch for ${payment.student.name}:`);
                    console.log(`   Student: ${payment.student.department?.name} - ${payment.student.course?.name} - Year ${payment.student.year} - Sem ${payment.student.semester}`);
                    console.log(`   Structure: ${payment.feeStructure.department?.name} - ${payment.feeStructure.course?.name} - Year ${payment.feeStructure.year} - Sem ${payment.feeStructure.semester}`);
                }
            } else {
                console.log(`❌ Payment ${payment._id} has missing student or fee structure`);
            }
        }

        console.log(`✅ Valid Fee Payments: ${validPayments}/${feePayments.length}`);
        console.log(`📊 Payment Status Distribution:`, paymentStats);

        // 5. Test Fee Matching Logic
        console.log('\n5. TESTING FEE MATCHING LOGIC');
        console.log('===============================');

        for (const student of studentProfiles.slice(0, 3)) { // Test first 3 students
            console.log(`\n🔍 Testing student: ${student.name}`);
            console.log(`   Profile: ${student.degree} - ${student.department} - ${student.course} - Year ${student.year} - Sem ${student.semester}`);

            // Find matching fee structures
            const matchingStructures = await FeeStructure.find({
                isActive: true
            }).populate('degreeType department course', 'name');

            const exactMatches = matchingStructures.filter(fs => 
                fs.degreeType?.name === student.degree &&
                fs.department?.name === student.department &&
                fs.course?.name === student.course &&
                fs.year === student.year &&
                fs.semester === student.semester
            );

            console.log(`   Matching fee structures: ${exactMatches.length}`);
            exactMatches.forEach(fs => {
                console.log(`   ✅ ${fs.name} - ₹${fs.totalAmount.toLocaleString()}`);
            });

            // Check if student has corresponding payments
            const studentPayments = feePayments.filter(fp => 
                fp.student?.email === student.email
            );

            console.log(`   Student fee payments: ${studentPayments.length}`);
            studentPayments.forEach(fp => {
                console.log(`   💰 ${fp.feeStructure?.name} - ${fp.paymentStatus} - ₹${fp.totalAmount.toLocaleString()}`);
            });
        }

        // 6. Summary and Recommendations
        console.log('\n6. SUMMARY & RECOMMENDATIONS');
        console.log('=============================');

        const issues = [];
        
        if (validStudents < students.length) {
            issues.push(`${students.length - validStudents} students have incomplete profiles`);
        }
        
        if (validStructures < feeStructures.length) {
            issues.push(`${feeStructures.length - validStructures} fee structures have incomplete data`);
        }
        
        if (validPayments < feePayments.length) {
            issues.push(`${feePayments.length - validPayments} fee payments have data issues`);
        }

        if (issues.length === 0) {
            console.log('🎉 All validations passed! Fee system is working correctly.');
        } else {
            console.log('⚠️  Issues found:');
            issues.forEach(issue => console.log(`   - ${issue}`));
        }

        console.log('\n📋 Recommendations:');
        console.log('1. Ensure all students have complete academic profiles');
        console.log('2. Create fee structures for all academic combinations');
        console.log('3. Generate fee payments for matching students');
        console.log('4. Test fee payment generation from admin panel');
        console.log('5. Verify student dashboard displays correct information');

    } catch (error) {
        console.error('Validation error:', error);
    } finally {
        await mongoose.disconnect();
    }
}

validateFeeSystem();
