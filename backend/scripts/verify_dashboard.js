const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables from parent directory
dotenv.config({ path: path.join(__dirname, '../.env') });

const connectDB = require('../config/database');
const User = require('../models/User');
const Exam = require('../models/Exam');
const FeeStructure = require('../models/FeeStructure');
const FeePayment = require('../models/FeePayment');
const Department = require('../models/Department');
const Course = require('../models/Course');
const DegreeType = require('../models/DegreeType');

const verifyDashboard = async () => {
    try {
        await connectDB();
        console.log('Connected to DB');

        // Clean up previous test data if any
        const testEmail = 'verify_dashboard_student@test.com';
        await User.deleteOne({ email: testEmail });

        // 1. Setup Data
        console.log('Setting up test data...');

        // Find existing Dept, Course, or create dummy
        let department = await Department.findOne({ code: 'TEST_DEPT' });
        if (!department) {
            department = await Department.create({
                name: 'Test Department',
                code: 'TEST_DEPT',
                description: 'For Verification'
            });
        }

        let degreeType = await DegreeType.findOne({ code: 'TEST_DEG' });
        if (!degreeType) {
            degreeType = await DegreeType.create({
                name: 'Test Degree',
                code: 'TEST_DEG',
                description: 'For Verification',
                duration: 4
            });
        }

        let course = await Course.findOne({ code: 'TEST_COURSE' });
        if (!course) {
            course = await Course.create({
                name: 'Test Course',
                code: 'TEST_COURSE',
                department: department._id,
                degreeType: degreeType._id,
                duration: 4,
                durationYears: 4,
                semesters: 8
            });
        }

        // Create Student: Year 2, Semester 3
        const student = await User.create({
            name: 'Verify Filter Student',
            email: testEmail,
            password: 'password123',
            role: 'Student',
            department: department._id,
            course: course._id,
            degree: degreeType._id,
            year: 2,
            semester: '3',
            status: 'Active'
        });
        console.log(`Created Student: ${student.name}, Year: ${student.year}, Sem: ${student.semester}`);

        // Create Valid Exam (Sem 3)
        const validExam = await Exam.create({
            title: 'Valid Semester 3 Exam',
            department: department._id,
            course: course._id,
            semester: '3',
            year: 2,
            examType: 'Internal',
            examDate: new Date(),
            startTime: '10:00',
            endTime: '12:00',
            duration: 120,
            venue: 'Hall A',
            maxMarks: 100,
            passingMarks: 40,
            createdBy: student._id // Just using student id as creator for simplicity, doesn't matter for filter
        });

        // Create Invalid Exam (Sem 1) - Should be filtered out
        const invalidExam = await Exam.create({
            title: 'Invalid Semester 1 Exam',
            department: department._id,
            course: course._id,
            semester: '1',
            year: 1,
            examType: 'Internal',
            examDate: new Date(),
            startTime: '10:00',
            endTime: '12:00',
            duration: 120,
            venue: 'Hall A',
            maxMarks: 100,
            passingMarks: 40,
            createdBy: student._id
        });

        // Create Fee Structure for Sem 3
        const feeStructure = await FeeStructure.create({
            name: 'Sem 3 Fee',
            degreeType: degreeType._id,
            department: department._id,
            course: course._id,
            year: 2,
            semester: '3', // Testing string '3'
            academicYear: '2025-2026',
            dueDate: new Date(),
            feeComponents: [{ name: 'Tuition', amount: 5000 }]
        });

        // 2. Verification Logic
        console.log('\n--- Verifying Exam Filtering ---');

        // Simulate getStudentExams logic
        // Logic copied from examController.js fix
        const examFilter = {
            department: student.department,
            course: student.course,
            isActive: true
        };
        // Default to student's current sem/year
        const semStr = student.semester.toString().replace('Semester ', '');
        const parsedSem = parseInt(semStr);
        if (!isNaN(parsedSem)) {
            examFilter.semester = parsedSem;
        }
        examFilter.year = student.year;

        const foundExams = await Exam.find(examFilter);
        console.log(`Found ${foundExams.length} exams.`);
        const hasValid = foundExams.some(e => e._id.toString() === validExam._id.toString());
        const hasInvalid = foundExams.some(e => e._id.toString() === invalidExam._id.toString());

        if (hasValid && !hasInvalid) {
            console.log('SUCCESS: Exam filtering correctly showed only Semester 3 exam.');
        } else {
            console.log('FAILURE: Exam filtering incorrect.');
            console.log(`Has Valid (Sem 3): ${hasValid}`);
            console.log(`Has Invalid (Sem 1): ${hasInvalid}`);
        }

        console.log('\n--- Verifying Fee Generation ---');

        // Simulate generateFeePayments logic used in feeController.js
        // We are checking if the student would be matched for the fee structure

        // Fee Structure criteria
        const fsCriteria = {
            role: 'Student',
            degree: feeStructure.degreeType,
            department: feeStructure.department,
            course: feeStructure.course,
            year: { $in: [Number(feeStructure.year), feeStructure.year.toString()] },
            status: 'Active'
        };

        // The tricky part: matching semester using logic from feeController
        // "semester: { $in: [feeStructure.semester, `Semester ${feeStructure.semester}`, feeStructure.semester?.toString().replace('Semester ', '')] }"
        fsCriteria.semester = { $in: [feeStructure.semester, `Semester ${feeStructure.semester}`, feeStructure.semester?.toString().replace('Semester ', '')] };

        const matchedStudents = await User.find(fsCriteria);
        console.log(`Found ${matchedStudents.length} students for fee generation (Sem 3).`);
        const isStudentMatched = matchedStudents.some(s => s._id.toString() === student._id.toString());

        if (isStudentMatched) {
            console.log('SUCCESS: Student (Sem 3) correctly matched for Fee Structure (Sem 3).');
        } else {
            console.log('FAILURE: Student not matched for fee generation.');
            console.log('Student Sem:', student.semester);
            console.log('Fee Structure Sem:', feeStructure.semester);
        }

        // Cleanup
        await User.deleteOne({ _id: student._id });
        await Exam.deleteOne({ _id: validExam._id });
        await Exam.deleteOne({ _id: invalidExam._id });
        await FeeStructure.deleteOne({ _id: feeStructure._id });
        // Keeping dept/course in case other tests matching them, or just leave them.

        console.log('\nVerification Complete.');
        process.exit(0);

    } catch (error) {
        console.error('Verification Failed:', error);
        process.exit(1);
    }
};

verifyDashboard();
