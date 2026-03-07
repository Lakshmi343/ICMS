const mongoose = require('mongoose');
const User = require('./models/User');
const Department = require('./models/Department');

// Create sample data
async function createSampleData() {
    try {
        // Connect to database
        await mongoose.connect('mongodb://localhost:27017/icms');
        console.log('Connected to MongoDB');

        // Create sample departments
        const departments = [
            { name: 'Computer Science', code: 'CS', description: 'Computer Science Department' },
            { name: 'Information Technology', code: 'IT', description: 'Information Technology Department' },
            { name: 'Electronics', code: 'EC', description: 'Electronics Department' }
        ];

        for (const deptData of departments) {
            const existingDept = await Department.findOne({ code: deptData.code });
            if (!existingDept) {
                const dept = new Department(deptData);
                await dept.save();
                console.log(`Created department: ${dept.name}`);
            } else {
                console.log(`Department already exists: ${existingDept.name}`);
            }
        }

        // Get departments
        const csDept = await Department.findOne({ code: 'CS' });
        const itDept = await Department.findOne({ code: 'IT' });

        // Create sample teachers
        const teachers = [
            {
                name: 'John Smith',
                email: 'john.smith@icms.edu',
                password: 'password123',
                role: 'Teacher',
                department: csDept._id,
                isActive: true
            },
            {
                name: 'Sarah Johnson',
                email: 'sarah.johnson@icms.edu',
                password: 'password123',
                role: 'Teacher',
                department: itDept._id,
                isActive: true
            }
        ];

        for (const teacherData of teachers) {
            const existingTeacher = await User.findOne({ email: teacherData.email });
            if (!existingTeacher) {
                const teacher = new User(teacherData);
                await teacher.save();
                console.log(`Created teacher: ${teacher.name}`);
            } else {
                console.log(`Teacher already exists: ${existingTeacher.name}`);
            }
        }

        // Create sample students
        const students = [
            {
                name: 'Alice Johnson',
                email: 'alice.johnson@icms.edu',
                password: 'password123',
                role: 'Student',
                rollNumber: 'CS2021001',
                department: csDept._id,
                year: 3,
                semester: 'Semester 5',
                isActive: true
            },
            {
                name: 'Bob Williams',
                email: 'bob.williams@icms.edu',
                password: 'password123',
                role: 'Student',
                rollNumber: 'CS2021002',
                department: csDept._id,
                year: 3,
                semester: 'Semester 5',
                isActive: true
            },
            {
                name: 'Charlie Brown',
                email: 'charlie.brown@icms.edu',
                password: 'password123',
                role: 'Student',
                rollNumber: 'CS2021003',
                department: csDept._id,
                year: 3,
                semester: 'Semester 5',
                isActive: true
            },
            {
                name: 'Diana Prince',
                email: 'diana.prince@icms.edu',
                password: 'password123',
                role: 'Student',
                rollNumber: 'IT2021001',
                department: itDept._id,
                year: 3,
                semester: 'Semester 5',
                isActive: true
            },
            {
                name: 'Edward Norton',
                email: 'edward.norton@icms.edu',
                password: 'password123',
                role: 'Student',
                rollNumber: 'IT2021002',
                department: itDept._id,
                year: 3,
                semester: 'Semester 5',
                isActive: true
            }
        ];

        for (const studentData of students) {
            const existingStudent = await User.findOne({ email: studentData.email });
            if (!existingStudent) {
                const student = new User(studentData);
                await student.save();
                console.log(`Created student: ${student.name} (${student.rollNumber})`);
            } else {
                console.log(`Student already exists: ${existingStudent.name}`);
            }
        }

        console.log('\nSample data created successfully!');
        console.log('\nLogin credentials:');
        console.log('Teacher: john.smith@icms.edu / password123');
        console.log('Student: alice.johnson@icms.edu / password123');

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await mongoose.disconnect();
    }
}

createSampleData();
