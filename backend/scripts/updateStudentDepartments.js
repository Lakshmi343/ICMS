const mongoose = require('mongoose');
const User = require('./models/User');
const Department = require('./models/Department');
require('dotenv').config();

const updateStudentDepartments = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/icms', {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });

        console.log('Connected to MongoDB');

        // Find all students without department
        const studentsWithoutDept = await User.find({
            role: 'Student',
            department: { $exists: false }
        });

        console.log(`Found ${studentsWithoutDept.length} students without department`);

        if (studentsWithoutDept.length === 0) {
            console.log('All students already have departments assigned');
            return;
        }

        // Get first department (or you can implement logic to assign based on course)
        const firstDepartment = await Department.findOne();
        
        if (!firstDepartment) {
            console.log('No departments found. Please create departments first.');
            return;
        }

        console.log(`Using department: ${firstDepartment.name}`);

        // Update all students without department
        const result = await User.updateMany(
            { role: 'Student', department: { $exists: false } },
            { department: firstDepartment._id }
        );

        console.log(`Updated ${result.modifiedCount} students with department`);

        // Verify the update
        const updatedStudents = await User.find({
            role: 'Student',
            department: firstDepartment._id
        }).select('name email department');

        console.log('Sample updated students:');
        updatedStudents.slice(0, 5).forEach(student => {
            console.log(`- ${student.name} (${student.email}) -> Department: ${student.department}`);
        });

    } catch (error) {
        console.error('Error updating student departments:', error);
    } finally {
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB');
    }
};

updateStudentDepartments();
