const mongoose = require('mongoose');
const Department = require('./models/Department');
const DegreeType = require('./models/DegreeType');
const Course = require('./models/Course');
const User = require('./models/User');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Script to create basic academic data for testing
async function createBasicAcademicData() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        // Create Degree Types
        const degreeTypes = [
            { name: 'Bachelor of Technology', code: 'B.Tech' },
            { name: 'Master of Technology', code: 'M.Tech' },
            { name: 'Bachelor of Science', code: 'B.Sc' },
            { name: 'Master of Science', code: 'M.Sc' }
        ];

        for (const degreeType of degreeTypes) {
            const existing = await DegreeType.findOne({ code: degreeType.code });
            if (!existing) {
                await DegreeType.create({ ...degreeType, status: 'Active' });
                console.log(`Created degree type: ${degreeType.name}`);
            }
        }

        // Create Departments
        const departments = [
            { name: 'Computer Science', code: 'CSE', head: 'Dr. Smith' },
            { name: 'Electronics Engineering', code: 'ECE', head: 'Dr. Johnson' },
            { name: 'Mechanical Engineering', code: 'ME', head: 'Dr. Brown' },
            { name: 'Civil Engineering', code: 'CE', head: 'Dr. Davis' }
        ];

        for (const dept of departments) {
            const existing = await Department.findOne({ code: dept.code });
            if (!existing) {
                await Department.create({ ...dept, status: 'Active' });
                console.log(`Created department: ${dept.name}`);
            }
        }

        // Get created degree types and departments
        const bTechDegree = await DegreeType.findOne({ code: 'B.Tech' });
        const cseDept = await Department.findOne({ code: 'CSE' });
        const eceDept = await Department.findOne({ code: 'ECE' });

        // Create Courses
        const courses = [
            {
                name: 'B.Tech Computer Science',
                code: 'CSE-BTECH',
                degreeType: bTechDegree._id,
                department: cseDept._id,
                durationYears: 4
            },
            {
                name: 'B.Tech Electronics',
                code: 'ECE-BTECH',
                degreeType: bTechDegree._id,
                department: eceDept._id,
                durationYears: 4
            }
        ];

        for (const course of courses) {
            const existing = await Course.findOne({ code: course.code });
            if (!existing) {
                await Course.create({ ...course, status: 'Active' });
                console.log(`Created course: ${course.name}`);
            }
        }

        // Create test students
        const cseCourse = await Course.findOne({ code: 'CSE-BTECH' });
        const eceCourse = await Course.findOne({ code: 'ECE-BTECH' });

        const students = [
            {
                name: 'John Doe',
                email: 'john.student@icms.com',
                password: 'student123',
                role: 'Student',
                degree: bTechDegree._id,
                department: cseDept._id,
                course: cseCourse._id,
                year: 2,
                semester: '1',
                phone: '9876543210'
            },
            {
                name: 'Jane Smith',
                email: 'jane.student@icms.com',
                password: 'student123',
                role: 'Student',
                degree: bTechDegree._id,
                department: cseDept._id,
                course: cseCourse._id,
                year: 1,
                semester: '1',
                phone: '9876543211'
            },
            {
                name: 'Mike Johnson',
                email: 'mike.student@icms.com',
                password: 'student123',
                role: 'Student',
                degree: bTechDegree._id,
                department: eceDept._id,
                course: eceCourse._id,
                year: 3,
                semester: '2',
                phone: '9876543212'
            }
        ];

        for (const studentData of students) {
            const existing = await User.findOne({ email: studentData.email });
            if (!existing) {
                const hashedPassword = await bcrypt.hash(studentData.password, 10);
                await User.create({ ...studentData, password: hashedPassword, status: 'Active' });
                console.log(`Created student: ${studentData.name} (${studentData.email})`);
            }
        }

        // Create admin user if not exists
        const adminExists = await User.findOne({ email: 'admin@icms.com' });
        if (!adminExists) {
            const adminPassword = await bcrypt.hash('admin123', 10);
            await User.create({
                name: 'System Administrator',
                email: 'admin@icms.com',
                password: adminPassword,
                role: 'Principal',
                status: 'Active'
            });
            console.log('Created admin user: admin@icms.com (password: admin123)');
        }

        console.log('\n=== BASIC ACADEMIC DATA CREATED ===');
        console.log('\nLogin Credentials:');
        console.log('Admin: admin@icms.com / admin123');
        console.log('Students:');
        console.log('- john.student@icms.com / student123 (CSE Year 2)');
        console.log('- jane.student@icms.com / student123 (CSE Year 1)');
        console.log('- mike.student@icms.com / student123 (ECE Year 3)');

    } catch (error) {
        console.error('Error creating basic data:', error);
    } finally {
        await mongoose.disconnect();
    }
}

createBasicAcademicData();
