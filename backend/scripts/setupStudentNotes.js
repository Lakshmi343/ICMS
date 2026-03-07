const mongoose = require('mongoose');
const User = require('./models/User');
const StudyNote = require('./models/StudyNote');
const Department = require('./models/Department');
const Course = require('./models/Course');
require('dotenv').config();

const setupStudentNotes = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/icms');
        
        console.log('=== Setting up Student Notes ===');

        // 1. Get or create a department
        let department = await Department.findOne();
        if (!department) {
            department = await Department.create({
                name: 'Computer Science',
                code: 'CS',
                description: 'Computer Science Department'
            });
            console.log('Created department:', department.name);
        } else {
            console.log('Using existing department:', department.name);
        }

        // 2. Get or create a course
        let course = await Course.findOne({ department: department._id });
        if (!course) {
            course = await Course.create({
                name: 'Bachelor of Computer Applications',
                code: 'BCA',
                department: department._id,
                degreeType: null // Will be populated if needed
            });
            console.log('Created course:', course.name);
        } else {
            console.log('Using existing course:', course.name);
        }

        // 3. Update student "one" with complete academic data
        const student = await User.findOne({ email: 'one@gmail.com', role: 'Student' });
        if (!student) {
            console.log('Student "one" not found!');
            return;
        }

        await User.findByIdAndUpdate(student._id, {
            department: department._id,
            course: course._id,
            year: 1,
            semester: '1'
        });

        console.log('Updated student "one" with complete academic data');

        // 4. Create sample study notes for this student
        const existingNotes = await StudyNote.findOne({
            department: department._id,
            course: course._id,
            year: 1,
            semester: '1'
        });

        if (!existingNotes) {
            // Create a sample note (without actual file for testing)
            const sampleNote = await StudyNote.create({
                title: 'Introduction to Computer Applications',
                description: 'Basic concepts of computer applications and programming',
                fileName: 'intro_computer_apps.pdf',
                filePath: '/uploads/sample/intro_computer_apps.pdf',
                fileSize: 1024000, // 1MB
                fileType: 'application/pdf',
                uploadedBy: student._id, // Use student as uploader for testing
                department: department._id,
                course: course._id,
                year: 1,
                semester: '1',
                tags: ['introduction', 'basics', 'computer applications'],
                isActive: true
            });

            await sampleNote.populate('uploadedBy department course', 'name email');
            console.log('Created sample study note:', sampleNote.title);
        } else {
            console.log('Study notes already exist for this criteria');
        }

        // 5. Verify the setup
        const updatedStudent = await User.findById(student._id)
            .populate('department', 'name')
            .populate('course', 'name code');

        const availableNotes = await StudyNote.find({
            department: department._id,
            course: course._id,
            year: 1,
            semester: '1',
            isActive: true
        }).populate('uploadedBy', 'name email role');

        console.log('\n=== VERIFICATION ===');
        console.log('Student:', updatedStudent.name);
        console.log('Department:', updatedStudent.department?.name);
        console.log('Course:', updatedStudent.course?.name);
        console.log('Year:', updatedStudent.year);
        console.log('Semester:', updatedStudent.semester);
        console.log('Available Notes:', availableNotes.length);
        
        availableNotes.forEach(note => {
            console.log(`- ${note.title} (uploaded by: ${note.uploadedBy?.name})`);
        });

        console.log('\n✅ Setup complete! Student "one" should now see study notes.');

    } catch (error) {
        console.error('Error:', error.message);
    } finally {
        await mongoose.disconnect();
    }
};

setupStudentNotes();
