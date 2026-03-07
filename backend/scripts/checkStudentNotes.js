const mongoose = require('mongoose');
const StudyNote = require('./models/StudyNote');
const User = require('./models/User');
const Department = require('./models/Department');
const Course = require('./models/Course');
require('dotenv').config();

const checkStudentNotesData = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/icms', {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });

        console.log('=== Student Notes Data Check ===\n');

        // Check departments
        const departments = await Department.find();
        console.log(`Total Departments: ${departments.length}`);
        departments.forEach(dept => {
            console.log(`- ${dept.name} (${dept._id})`);
        });

        // Check courses
        const courses = await Course.find().populate('department degreeType');
        console.log(`\nTotal Courses: ${courses.length}`);
        courses.forEach(course => {
            console.log(`- ${course.name} (${course.code}) - Dept: ${course.department?.name}, Degree: ${course.degreeType?.name}`);
        });

        // Check students
        const students = await User.find({ role: 'Student' })
            .populate('department', 'name')
            .populate('course', 'name code')
            .populate('degree', 'name code');
        
        console.log(`\nTotal Students: ${students.length}`);
        students.forEach(student => {
            console.log(`- ${student.name} (${student.email})`);
            console.log(`  Department: ${student.department?.name || 'NOT ASSIGNED'}`);
            console.log(`  Course: ${student.course?.name || 'NOT ASSIGNED'}`);
            console.log(`  Year: ${student.year || 'NOT SET'}`);
            console.log(`  Semester: ${student.semester || 'NOT SET'}`);
            console.log(`  Degree: ${student.degree?.name || 'NOT ASSIGNED'}`);
        });

        // Check study notes
        const studyNotes = await StudyNote.find({ isActive: true })
            .populate('uploadedBy', 'name email role')
            .populate('department', 'name')
            .populate('course', 'name code');
        
        console.log(`\nTotal Study Notes: ${studyNotes.length}`);
        studyNotes.forEach(note => {
            console.log(`- ${note.title}`);
            console.log(`  Department: ${note.department?.name}`);
            console.log(`  Course: ${note.course?.name}`);
            console.log(`  Year: ${note.year}, Semester: ${note.semester}`);
            console.log(`  Uploaded by: ${note.uploadedBy?.name} (${note.uploadedBy?.role})`);
        });

        // Check for potential matches
        console.log('\n=== Potential Student-Note Matches ===');
        students.forEach(student => {
            if (student.department && student.course && student.year && student.semester) {
                const matchingNotes = studyNotes.filter(note => 
                    note.department?._id.toString() === student.department._id.toString() &&
                    note.course?._id.toString() === student.course._id.toString() &&
                    note.year === student.year &&
                    note.semester === student.semester
                );
                
                console.log(`\nStudent: ${student.name}`);
                console.log(`Should receive ${matchingNotes.length} notes:`);
                matchingNotes.forEach(note => {
                    console.log(`  - ${note.title}`);
                });
            } else {
                console.log(`\nStudent: ${student.name} - INCOMPLETE DATA (missing department/course/year/semester)`);
            }
        });

    } catch (error) {
        console.error('Error checking data:', error);
    } finally {
        await mongoose.disconnect();
        console.log('\nDisconnected from MongoDB');
    }
};

checkStudentNotesData();
