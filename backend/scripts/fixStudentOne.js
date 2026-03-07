const mongoose = require('mongoose');
const User = require('./models/User');
const Department = require('./models/Department');
require('dotenv').config();

const fixStudentOne = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/icms');
        
        console.log('=== Fixing Student "one" ===');
        
        // Find student "one"
        const student = await User.findOne({ email: 'one@gmail.com', role: 'Student' });
        
        if (!student) {
            console.log('Student "one" not found!');
            return;
        }
        
        console.log('Found student:', student.name);
        console.log('Current department:', student.department || 'NOT ASSIGNED');
        
        // Get first available department
        const department = await Department.findOne();
        
        if (!department) {
            console.log('No departments found! Please create a department first.');
            return;
        }
        
        console.log('Assigning department:', department.name);
        
        // Update student with department
        await User.findByIdAndUpdate(student._id, { 
            department: department._id,
            year: student.year || 1,
            semester: student.semester || '1'
        });
        
        console.log('Student updated successfully!');
        
        // Verify the update
        const updatedStudent = await User.findById(student._id).populate('department', 'name');
        console.log('Updated student data:');
        console.log('- Name:', updatedStudent.name);
        console.log('- Department:', updatedStudent.department?.name);
        console.log('- Year:', updatedStudent.year);
        console.log('- Semester:', updatedStudent.semester);
        
    } catch (error) {
        console.error('Error:', error.message);
    } finally {
        await mongoose.disconnect();
    }
};

fixStudentOne();
