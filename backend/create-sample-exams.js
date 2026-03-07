const mongoose = require('mongoose');
const Exam = require('./models/Exam');
const User = require('./models/User');
const Department = require('./models/Department');
const Course = require('./models/Course');

// Create comprehensive sample exam data
async function createSampleExams() {
    try {
        // Connect to database
        await mongoose.connect('mongodb://localhost:27017/icms', {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });
        console.log('Connected to MongoDB');

        // Find admin, departments, and courses
        const admin = await User.findOne({ role: 'admin' });
        const departments = await Department.find().limit(3);
        const courses = await Course.find().limit(10);

        if (!admin) {
            console.log('❌ No admin user found. Please create an admin user first.');
            return;
        }

        if (departments.length === 0) {
            console.log('❌ No departments found. Please create departments first.');
            return;
        }

        if (courses.length === 0) {
            console.log('❌ No courses found. Please create courses first.');
            return;
        }

        console.log(`Found ${departments.length} departments and ${courses.length} courses`);

        // Sample exam data
        const sampleExams = [
            // Computer Science Department - Year 1
            {
                title: 'Programming Fundamentals - Internal Assessment',
                description: 'Internal assessment covering basic programming concepts, data structures, and algorithms',
                examType: 'Internal',
                department: departments[0]?._id,
                course: courses.find(c => c.name?.includes('Programming'))?._id || courses[0]?._id,
                semester: 1,
                year: 1,
                examDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
                startTime: '09:00 AM',
                endTime: '12:00 PM',
                duration: '3 Hours',
                venue: 'Computer Lab - Room 101',
                maxMarks: 100,
                passingMarks: 40,
                instructions: 'Bring your own calculator. No electronic devices allowed.',
                createdBy: admin._id,
                isActive: true
            },
            {
                title: 'Mathematics I - Midterm Examination',
                description: 'Midterm exam covering calculus, linear algebra, and discrete mathematics',
                examType: 'Midterm',
                department: departments[0]?._id,
                course: courses.find(c => c.name?.includes('Mathematics'))?._id || courses[1]?._id,
                semester: 1,
                year: 1,
                examDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
                startTime: '02:00 PM',
                endTime: '05:00 PM',
                duration: '3 Hours',
                venue: 'Main Hall - Block A',
                maxMarks: 80,
                passingMarks: 32,
                instructions: 'All working must be shown. Formula sheets not allowed.',
                createdBy: admin._id,
                isActive: true
            },
            // Computer Science Department - Year 2
            {
                title: 'Data Structures - Practical Exam',
                description: 'Practical examination on data structures implementation using C++',
                examType: 'Practical',
                department: departments[0]?._id,
                course: courses.find(c => c.name?.includes('Data Structures'))?._id || courses[2]?._id,
                semester: 3,
                year: 2,
                examDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000), // 21 days from now
                startTime: '10:00 AM',
                endTime: '01:00 PM',
                duration: '3 Hours',
                venue: 'Computer Lab - Room 205',
                maxMarks: 60,
                passingMarks: 24,
                instructions: 'Laptops will be provided. Save your work frequently.',
                createdBy: admin._id,
                isActive: true
            },
            {
                title: 'Database Management - Viva Voce',
                description: 'Oral examination on database concepts and SQL',
                examType: 'Viva',
                department: departments[0]?._id,
                course: courses.find(c => c.name?.includes('Database'))?._id || courses[3]?._id,
                semester: 4,
                year: 2,
                examDate: new Date(Date.now() + 28 * 24 * 60 * 60 * 1000), // 28 days from now
                startTime: '09:00 AM',
                endTime: '05:00 PM',
                duration: '30 Minutes per student',
                venue: 'Faculty Room - CS Department',
                maxMarks: 50,
                passingMarks: 20,
                instructions: 'Bring your project files and documentation.',
                createdBy: admin._id,
                isActive: true
            },
            // Electronics Department - Year 1
            {
                title: 'Basic Electronics - Internal Test',
                description: 'Internal test on basic electronic components and circuits',
                examType: 'Internal',
                department: departments[1]?._id,
                course: courses.find(c => c.name?.includes('Electronics'))?._id || courses[4]?._id,
                semester: 1,
                year: 1,
                examDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10 days from now
                startTime: '11:00 AM',
                endTime: '01:00 PM',
                duration: '2 Hours',
                venue: 'Electronics Lab - Room 301',
                maxMarks: 70,
                passingMarks: 28,
                instructions: 'Bring necessary electronic components and tools.',
                createdBy: admin._id,
                isActive: true
            },
            // Mechanical Department - Year 3
            {
                title: 'Thermodynamics - Final Examination',
                description: 'Final exam covering laws of thermodynamics and heat transfer',
                examType: 'Final',
                department: departments[2]?._id,
                course: courses.find(c => c.name?.includes('Thermodynamics'))?._id || courses[5]?._id,
                semester: 5,
                year: 3,
                examDate: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000), // 35 days from now
                startTime: '09:30 AM',
                endTime: '12:30 PM',
                duration: '3 Hours',
                venue: 'Exam Hall - Block C',
                maxMarks: 100,
                passingMarks: 40,
                instructions: 'Steam tables and log books will be provided.',
                createdBy: admin._id,
                isActive: true
            },
            // Assignment type exam
            {
                title: 'Web Development Assignment',
                description: 'Build a responsive website using HTML, CSS, and JavaScript',
                examType: 'Assignment',
                department: departments[0]?._id,
                course: courses.find(c => c.name?.includes('Web'))?._id || courses[6]?._id,
                semester: 2,
                year: 1,
                examDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
                startTime: 'Submission by 11:59 PM',
                endTime: 'Online Submission',
                duration: '1 Week',
                venue: 'Online - Learning Management System',
                maxMarks: 50,
                passingMarks: 20,
                instructions: 'Submit source code and live demo link. Late submissions will not be accepted.',
                createdBy: admin._id,
                isActive: true
            }
        ];

        // Clear existing exam data
        await Exam.deleteMany({});
        console.log('Cleared existing exam data');

        // Insert sample exams
        const createdExams = await Exam.insertMany(sampleExams);
        console.log(`✅ Created ${createdExams.length} sample exams:`);
        
        createdExams.forEach((exam, index) => {
            console.log(`\n${index + 1}. ${exam.title}`);
            console.log(`   Type: ${exam.examType}`);
            console.log(`   Department: ${exam.department}`);
            console.log(`   Course: ${exam.course}`);
            console.log(`   Year: ${exam.year}, Semester: ${exam.semester}`);
            console.log(`   Date: ${exam.examDate.toLocaleDateString()}`);
            console.log(`   Time: ${exam.startTime} - ${exam.endTime}`);
            console.log(`   Venue: ${exam.venue}`);
            console.log(`   Max Marks: ${exam.maxMarks}, Passing: ${exam.passingMarks}`);
        });

        console.log('\n📋 API Endpoints Created:');
        console.log('\n👨‍💼 Admin Endpoints:');
        console.log('   - POST /api/exams (Create exam)');
        console.log('   - GET /api/exams (Get all exams with filters)');
        console.log('   - GET /api/exams/:id (Get exam by ID)');
        console.log('   - PUT /api/exams/:id (Update exam)');
        console.log('   - DELETE /api/exams/:id (Delete exam)');
        console.log('   - POST /api/exams/:id/results (Add exam results)');
        console.log('   - GET /api/exams/stats (Get exam statistics)');
        
        console.log('\n👨‍🎓 Student Endpoints:');
        console.log('   - GET /api/exams/student/exams (Get student\'s exams)');
        
        console.log('\n🔍 Query Parameters:');
        console.log('   - department: Filter by department ID');
        console.log('   - course: Filter by course ID');
        console.log('   - semester: Filter by semester (1-10)');
        console.log('   - year: Filter by year (1-4)');
        console.log('   - examType: Filter by exam type');
        console.log('   - startDate: Filter by start date');
        console.log('   - endDate: Filter by end date');
        console.log('   - page: Pagination page number');
        console.log('   - limit: Items per page');

        console.log('\n🚀 Next Steps:');
        console.log('1. Test API endpoints with Postman or curl');
        console.log('2. Create frontend components for exam management');
        console.log('3. Add exam management to admin dashboard');
        console.log('4. Add exam viewing to student dashboard');

    } catch (error) {
        console.error('❌ Error creating sample exams:', error);
    } finally {
        await mongoose.disconnect();
        console.log('\nDisconnected from MongoDB');
    }
}

createSampleExams();
