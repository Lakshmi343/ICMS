const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../.env') });

const connectDB = require('../config/database');
const User = require('../models/User');
const Course = require('../models/Course');
const Department = require('../models/Department');
const DegreeType = require('../models/DegreeType');

const fixStudentData = async () => {
    try {
        await connectDB();
        console.log('Connected to DB');

        // Get the student
        const student = await User.findOne({ role: 'Student' });

        if (!student) {
            console.log('No students found to fix.');
            process.exit(0);
        }

        console.log(`Found Student: ${student.name} (${student.email})`);

        // Find a valid Department and Course (preferably the ones created by verify script or existing ones)
        // We'll try to find 'Test Department' first, explicitly used in verify script
        let department = await Department.findOne({ code: 'TEST_DEPT' });
        if (!department) {
            // Fallback to any department
            department = await Department.findOne();
        }

        if (!department) {
            console.error('No departments found in DB. Cannot fix student.');
            process.exit(1);
        }

        // Find a valid Course for this department
        let course = await Course.findOne({ department: department._id });
        if (!course) {
            // Fallback to any course
            course = await Course.findOne();
        }

        if (!course) {
            console.error('No courses found in DB. Cannot fix student.');
            process.exit(1);
        }

        // Find degree type
        let degree = await DegreeType.findOne({ _id: course.degreeType });
        if (!degree) degree = await DegreeType.findOne();

        console.log(`Assigning:`);
        console.log(`- Department: ${department.name}`);
        console.log(`- Course: ${course.name}`);
        console.log(`- Year: 2`);
        console.log(`- Semester: "3"`);

        // Update Student
        student.department = department._id;
        student.course = course._id;
        student.degree = degree ? degree._id : undefined;
        student.year = 2;
        student.semester = "3"; // Matching the "Valid Exam" from verify script

        await student.save();

        console.log('Student updated successfully!');
        process.exit(0);

    } catch (error) {
        console.error('Fix Failed:', error);
        process.exit(1);
    }
};

fixStudentData();
