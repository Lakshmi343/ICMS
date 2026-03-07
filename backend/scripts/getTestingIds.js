const mongoose = require('mongoose');
const Department = require('./models/Department');
const Course = require('./models/Course');
const User = require('./models/User');
require('dotenv').config();

const getIdsForTesting = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/icms');
        
        console.log('=== Getting IDs for Fee Management Testing ===\n');

        // Get departments
        const departments = await Department.find();
        console.log('📋 Departments:');
        departments.forEach(dept => {
            console.log(`  ${dept.name} (${dept.code}): ${dept._id}`);
        });

        // Get courses with departments
        const courses = await Course.find().populate('department', 'name');
        console.log('\n📚 Courses:');
        courses.forEach(course => {
            console.log(`  ${course.name} (${course.code}): ${course._id}`);
            console.log(`    Department: ${course.department?.name} (${course.department?._id})`);
        });

        // Get students
        const students = await User.find({ role: 'Student' }).populate('department course', 'name');
        console.log('\n👨‍🎓 Students:');
        students.forEach(student => {
            console.log(`  ${student.name} (${student.email}): ${student._id}`);
            console.log(`    Department: ${student.department?.name} (${student.department?._id})`);
            console.log(`    Course: ${student.course?.name} (${student.course?._id})`);
            console.log(`    Year: ${student.year}, Semester: ${student.semester}`);
        });

        console.log('\n=== Postman Environment Variables ===');
        if (departments.length > 0) {
            console.log(`department_id = ${departments[0]._id}`);
        }
        if (courses.length > 0) {
            console.log(`course_id = ${courses[0]._id}`);
        }
        if (students.length > 0) {
            console.log(`student_id = ${students[0]._id}`);
        }

        console.log('\n=== Sample Fee Structure Request ===');
        if (departments.length > 0 && courses.length > 0) {
            console.log('POST http://localhost:5000/api/fee/structure');
            console.log('Authorization: Bearer your_token_here');
            console.log('Content-Type: application/json');
            console.log('');
            console.log(JSON.stringify({
                name: `${courses[0].name} - Year 1 Semester 1`,
                description: `Fee structure for ${courses[0].name} first year`,
                department: departments[0]._id,
                course: courses[0]._id,
                year: 1,
                semester: "1",
                feeComponents: [
                    { name: "Tuition Fee", amount: 25000, description: "Regular tuition fees" },
                    { name: "Library Fee", amount: 2000, description: "Library access" },
                    { name: "Lab Fee", amount: 3000, description: "Laboratory fees" }
                ],
                dueDate: "2024-12-31",
                lateFee: 500,
                lateFeeType: "fixed",
                academicYear: "2024-2025"
            }, null, 2));
        }

    } catch (error) {
        console.error('Error:', error.message);
    } finally {
        await mongoose.disconnect();
        console.log('\nDisconnected from MongoDB');
    }
};

getIdsForTesting();
