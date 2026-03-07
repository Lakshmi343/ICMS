const mongoose = require('mongoose');
const User = require('./models/User');
const Department = require('./models/Department');
const DegreeType = require('./models/DegreeType');
const Course = require('./models/Course');
const FeeStructure = require('./models/FeeStructure');
const FeePayment = require('./models/FeePayment');
require('dotenv').config();

// Script to create dummy fee data for testing
async function createDummyFeeData() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        // Get existing data
        const departments = await Department.find({ status: 'Active' });
        const degreeTypes = await DegreeType.find({ status: 'Active' });
        const courses = await Course.find({ status: 'Active' });
        const students = await User.find({ role: 'Student', status: 'Active' })
            .populate('department course degree');

        console.log(`Found: ${departments.length} departments, ${degreeTypes.length} degree types, ${courses.length} courses, ${students.length} students`);

        if (departments.length === 0 || degreeTypes.length === 0 || courses.length === 0 || students.length === 0) {
            console.log('Please create departments, degree types, courses, and students first');
            return;
        }

        // Create sample fee structures
        const feeStructures = [];
        
        for (const student of students.slice(0, 5)) { // Create for first 5 students
            for (let year = 1; year <= (student.year || 1); year++) {
                for (let semester = 1; semester <= 2; semester++) {
                    // Skip if future semester
                    if (year > (student.year || 1) || (year === (student.year || 1) && semester > (parseInt(student.semester) || 1)) {
                        continue;
                    }

                    // Check if fee structure already exists
                    const existing = await FeeStructure.findOne({
                        degreeType: student.course?.degreeType || student.degree,
                        department: student.department,
                        course: student.course,
                        year: year,
                        semester: semester.toString(),
                        academicYear: '2024-2025'
                    });

                    if (existing) {
                        console.log(`Fee structure already exists for Year ${year}, Sem ${semester}`);
                        continue;
                    }

                    const feeStructure = await FeeStructure.create({
                        name: `${student.course?.name || 'Course'} - Year ${year} Semester ${semester} Fees`,
                        description: `Tuition and other fees for ${student.course?.name || 'Course'} Year ${year} Semester ${semester}`,
                        degreeType: student.course?.degreeType || student.degree,
                        department: student.department,
                        course: student.course,
                        year: year,
                        semester: semester.toString(),
                        academicYear: '2024-2025',
                        dueDate: new Date(2024, 7 + semester, 15), // Aug/Sep 2024
                        feeComponents: [
                            { name: 'Tuition Fee', amount: 50000, description: 'Annual tuition fee' },
                            { name: 'Library Fee', amount: 2000, description: 'Library and lab access' },
                            { name: 'Examination Fee', amount: 3000, description: 'Semester examination fees' },
                            { name: 'Development Fee', amount: 5000, description: 'Infrastructure development' }
                        ],
                        lateFee: 1000,
                        lateFeeType: 'fixed'
                    });

                    await feeStructure.populate('degreeType department course', 'name');
                    console.log(`Created fee structure: ${feeStructure.name}`);
                    feeStructures.push(feeStructure);

                    // Create fee payment for the student
                    const existingPayment = await FeePayment.findOne({
                        student: student._id,
                        feeStructure: feeStructure._id,
                        academicYear: '2024-2025',
                        semester: semester.toString()
                    });

                    if (!existingPayment) {
                        const paymentStatus = Math.random() > 0.5 ? 'paid' : (Math.random() > 0.5 ? 'partial' : 'unpaid');
                        const paidAmount = paymentStatus === 'paid' ? feeStructure.totalAmount : 
                                        paymentStatus === 'partial' ? feeStructure.totalAmount * 0.6 : 0;

                        const feePayment = await FeePayment.create({
                            student: student._id,
                            feeStructure: feeStructure._id,
                            academicYear: '2024-2025',
                            semester: semester.toString(),
                            totalAmount: feeStructure.totalAmount,
                            paidAmount: paidAmount,
                            balanceAmount: feeStructure.totalAmount - paidAmount,
                            dueDate: feeStructure.dueDate,
                            paymentStatus: paymentStatus,
                            payments: paidAmount > 0 ? [{
                                amount: paidAmount,
                                paymentMethod: paymentStatus === 'partial' ? 'Cash' : 'Online Transfer',
                                paymentDate: new Date(2024, 6 + semester, 10),
                                receiptNumber: `RCPT-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                                paidBy: student.name,
                                collectedBy: student._id, // Admin ID would go here
                                remarks: paymentStatus === 'partial' ? 'Partial payment' : 'Full payment'
                            }] : []
                        });

                        console.log(`Created fee payment for ${student.name} - ${paymentStatus}`);
                    }
                }
            }
        }

        console.log('\n=== DUMMY DATA CREATED ===');
        console.log(`Fee Structures: ${feeStructures.length}`);
        console.log(`Students with fees: ${students.slice(0, 5).length}`);
        console.log('\nYou can now test the student fee dashboard with these accounts:');
        
        for (const student of students.slice(0, 3)) {
            console.log(`- ${student.name} (${student.email}) - ${student.course?.name} Year ${student.year}`);
        }

    } catch (error) {
        console.error('Error creating dummy data:', error);
    } finally {
        await mongoose.disconnect();
    }
}

createDummyFeeData();
