// Simple check for student "one" and available notes
const mongoose = require('mongoose');
const User = require('./models/User');
const StudyNote = require('./models/StudyNote');
require('dotenv').config();

const quickCheck = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/icms');
        
        console.log('=== Quick Student Notes Check ===');
        
        // Find student "one"
        const student = await User.findOne({ email: 'one@gmail.com', role: 'Student' })
            .populate('department', 'name')
            .populate('course', 'name code');
            
        if (!student) {
            console.log('Student "one" not found!');
            return;
        }
        
        console.log('\nSTUDENT DATA:');
        console.log(`Name: ${student.name}`);
        console.log(`Email: ${student.email}`);
        console.log(`Department: ${student.department?.name || 'NOT ASSIGNED'} (ID: ${student.department || 'NULL'})`);
        console.log(`Course: ${student.course?.name || 'NOT ASSIGNED'} (ID: ${student.course || 'NULL'})`);
        console.log(`Year: ${student.year || 'NOT SET'}`);
        console.log(`Semester: ${student.semester || 'NOT SET'}`);
        
        // Check if student has complete data
        const hasCompleteData = student.department && student.course && student.year && student.semester;
        console.log(`\nComplete Data: ${hasCompleteData ? 'YES' : 'NO'}`);
        
        // Find all study notes
        const allNotes = await StudyNote.find({ isActive: true })
            .populate('department', 'name')
            .populate('course', 'name code');
            
        console.log(`\nTOTAL STUDY NOTES: ${allNotes.length}`);
        
        if (allNotes.length > 0) {
            console.log('\nAVAILABLE NOTES:');
            allNotes.forEach((note, index) => {
                console.log(`${index + 1}. ${note.title}`);
                console.log(`   Department: ${note.department?.name || 'NULL'} (ID: ${note.department})`);
                console.log(`   Course: ${note.course?.name || 'NULL'} (ID: ${note.course})`);
                console.log(`   Year: ${note.year}, Semester: ${note.semester}`);
            });
        }
        
        // Find matching notes for this student
        if (hasCompleteData) {
            const matchingNotes = await StudyNote.find({
                department: student.department,
                course: student.course,
                year: student.year,
                semester: student.semester,
                isActive: true
            }).populate('department', 'name').populate('course', 'name');
            
            console.log(`\nMATCHING NOTES FOR STUDENT: ${matchingNotes.length}`);
            matchingNotes.forEach(note => {
                console.log(`- ${note.title}`);
            });
        } else {
            console.log('\nCANNOT FIND MATCHING NOTES - STUDENT DATA INCOMPLETE');
        }
        
    } catch (error) {
        console.error('Error:', error.message);
    } finally {
        await mongoose.disconnect();
    }
};

quickCheck();
