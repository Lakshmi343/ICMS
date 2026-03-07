const mongoose = require('mongoose');
const FeeStructure = require('./models/FeeStructure');
const User = require('./models/User');
const Department = require('./models/Department');
const Course = require('./models/Course');
require('dotenv').config();

const setupFeeManagement = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/icms');
        
        console.log('=== Setting up Fee Management System ===\n');

        // 1. Get departments and courses
        const departments = await Department.find();
        const courses = await Course.find().populate('department');

        if (departments.length === 0) {
            console.log('No departments found. Please create departments first.');
            return;
        }

        if (courses.length === 0) {
            console.log('No courses found. Please create courses first.');
            return;
        }

        console.log(`Found ${departments.length} departments and ${courses.length} courses`);

        // 2. Create sample fee structures for each course
        const currentAcademicYear = new Date().getFullYear() + '-' + (new Date().getFullYear() + 1);
        
        for (const course of courses) {
            for (let year = 1; year <= 4; year++) {
                for (const semester of ['1', '2']) {
                    // Check if fee structure already exists
                    const existingStructure = await FeeStructure.findOne({
                        department: course.department._id,
                        course: course._id,
                        year,
                        semester,
                        academicYear: currentAcademicYear,
                        isActive: true
                    });

                    if (existingStructure) {
                        console.log(`Fee structure already exists for ${course.name} - Year ${year}, Sem ${semester}`);
                        continue;
                    }

                    // Create fee structure with sample components
                    const dueDate = new Date();
                    dueDate.setMonth(dueDate.getMonth() + 2); // Due in 2 months

                    const feeComponents = [
                        { name: 'Tuition Fee', amount: 25000, description: 'Regular tuition fees' },
                        { name: 'Library Fee', amount: 2000, description: 'Library access and resources' },
                        { name: 'Laboratory Fee', amount: 3000, description: 'Lab equipment and materials' },
                        { name: 'Examination Fee', amount: 1500, description: 'Semester examination fees' },
                        { name: 'Development Fee', amount: 2000, description: 'Campus development and maintenance' }
                    ];

                    const feeStructure = await FeeStructure.create({
                        name: `${course.name} - Year ${year} Semester ${semester}`,
                        description: `Fee structure for ${course.name} students in year ${year}, semester ${semester}`,
                        department: course.department._id,
                        course: course._id,
                        year,
                        semester,
                        feeComponents,
                        dueDate,
                        lateFee: 500,
                        lateFeeType: 'fixed',
                        academicYear: currentAcademicYear
                    });

                    console.log(`Created fee structure: ${feeStructure.name} - Total: ₹${feeStructure.totalAmount}`);
                }
            }
        }

        // 3. Update existing students with fee status
        const students = await User.find({ role: 'Student', status: 'Active' });
        console.log(`\nUpdating fee status for ${students.length} students...`);

        for (const student of students) {
            if (!student.feeStatus) {
                student.feeStatus = 'unpaid';
                student.servicesRestricted = false;
                await student.save();
            }
        }

        console.log('Student fee status updated successfully');

        // 4. Display summary
        const totalStructures = await FeeStructure.countDocuments({ isActive: true });
        const totalStudents = await User.countDocuments({ role: 'Student' });
        const studentsWithRestrictions = await User.countDocuments({ 
            role: 'Student', 
            servicesRestricted: true 
        });

        console.log('\n=== Setup Summary ===');
        console.log(`Total Fee Structures: ${totalStructures}`);
        console.log(`Total Students: ${totalStudents}`);
        console.log(`Students with Service Restrictions: ${studentsWithRestrictions}`);
        console.log(`Academic Year: ${currentAcademicYear}`);

        console.log('\n✅ Fee Management System Setup Complete!');
        console.log('\nNext Steps:');
        console.log('1. Access Admin Dashboard → Fee Management to create/manage fee structures');
        console.log('2. Generate fee payments for students');
        console.log('3. Process student payments');
        console.log('4. Students can view their fee status in Student Portal');

    } catch (error) {
        console.error('Error setting up fee management:', error.message);
    } finally {
        await mongoose.disconnect();
        console.log('\nDisconnected from MongoDB');
    }
};

setupFeeManagement();
