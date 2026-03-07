const mongoose = require('mongoose');
const User = require('./models/User');
const Department = require('./models/Department');

// Test database connection and check for students
async function testStudents() {
    try {
        // Connect to database
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/icms');
        console.log('Connected to MongoDB');

        // Check departments
        const departments = await Department.find({});
        console.log('Departments found:', departments.length);
        departments.forEach(dept => {
            console.log(`- ${dept.name} (${dept._id})`);
        });

        // Check students
        const students = await User.find({ role: 'Student' }).populate('department');
        console.log('Students found:', students.length);
        students.forEach(student => {
            console.log(`- ${student.name} (${student.rollNumber}) - Dept: ${student.department?.name || 'None'}`);
        });

        // Check teachers
        const teachers = await User.find({ role: 'Teacher' }).populate('department');
        console.log('Teachers found:', teachers.length);
        teachers.forEach(teacher => {
            console.log(`- ${teacher.name} - Dept: ${teacher.department?.name || 'None'}`);
        });

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await mongoose.disconnect();
    }
}

testStudents();
