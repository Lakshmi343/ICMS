const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../.env') });

const connectDB = require('../config/database');
const User = require('../models/User');
const Exam = require('../models/Exam');
const Course = require('../models/Course');
const Department = require('../models/Department');

const checkStudentData = async () => {
    try {
        await connectDB();
        console.log('Connected to DB');

        // Get the first student user found
        const student = await User.findOne({ role: 'Student' })
            .populate('department')
            .populate('course');

        if (!student) {
            console.log('No students found in DB.');
            process.exit(0);
        }

        console.log('\n--- Student Details ---');
        console.log(`ID: ${student._id}`);
        console.log(`Name: ${student.name}`);
        console.log(`Email: ${student.email}`);
        console.log(`Department: ${student.department?.name} (${student.department?._id})`);
        console.log(`Course: ${student.course?.name} (${student.course?._id})`);
        console.log(`Semester: ${student.semester} (Type: ${typeof student.semester})`);
        console.log(`Year: ${student.year} (Type: ${typeof student.year})`);

        // Check for specific mismatch issues
        if (!student.department) console.warn('WARNING: Student has no department!');
        if (!student.course) console.warn('WARNING: Student has no course!');

        console.log('\n--- Finding Potential Exams ---');

        // Find ALL exams and check why they might fail matching
        const allExams = await Exam.find()
            .populate('department', 'name')
            .populate('course', 'name');

        console.log(`Total Exams in DB: ${allExams.length}`);

        let matchCount = 0;

        for (const exam of allExams) {
            let reasons = [];

            // Dept Check
            const deptMatch = student.department && exam.department && student.department._id.toString() === exam.department._id.toString();
            if (!deptMatch) reasons.push(`Dept Mismatch (${exam.department?.name} vs ${student.department?.name})`);

            // Course Check
            const courseMatch = student.course && exam.course && student.course._id.toString() === exam.course._id.toString();
            if (!courseMatch) reasons.push(`Course Mismatch (${exam.course?.name} vs ${student.course?.name})`);

            // Semester Check
            // Logic form controller:
            const semStr = student.semester?.toString().replace('Semester ', '');
            const studentSem = parseInt(semStr);
            const examSem = exam.semester;
            const semMatch = !isNaN(studentSem) && studentSem === examSem;

            if (!semMatch) reasons.push(`Semester Mismatch (Exam: ${examSem} vs Student: ${studentSem} [from "${student.semester}"])`);

            // Year Check
            const yearMatch = student.year === exam.year;
            if (!yearMatch) reasons.push(`Year Mismatch (Exam: ${exam.year} vs Student: ${student.year})`);

            // Active Check
            if (!exam.isActive) reasons.push('Exam not active');

            if (reasons.length === 0) {
                console.log(`\n[MATCH] Exam: "${exam.title}" SHOULD be visible.`);
                matchCount++;
            } else {
                console.log(`\n[NO MATCH] Exam: "${exam.title}"`);
                reasons.forEach(r => console.log(`  - ${r}`));
            }
        }

        if (matchCount === 0) {
            console.log('\nanalyzed all exams. NONE match this student.');
        }

        process.exit(0);

    } catch (error) {
        console.error('Check Failed:', error);
        process.exit(1);
    }
};

checkStudentData();
