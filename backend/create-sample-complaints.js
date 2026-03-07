const mongoose = require('mongoose');
const HostelComplaint = require('./models/HostelComplaint');
const User = require('./models/User');

// Create sample complaint data
async function createSampleComplaints() {
    try {
        // Connect to database
        await mongoose.connect('mongodb://localhost:27017/icms', {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });
        console.log('Connected to MongoDB');

        // Find students to create complaints for
        const students = await User.find({ role: 'student' }).limit(5);
        console.log(`Found ${students.length} students`);

        if (students.length === 0) {
            console.log('No students found. Please create student users first.');
            return;
        }

        // Sample complaint data
        const sampleComplaints = [
            {
                student: students[0]?._id,
                category: 'Food',
                title: 'Food Quality Issue',
                description: 'The food in mess was not fresh today. The rice was undercooked and vegetables were overcooked.',
                roomNumber: students[0]?.roomNumber || 'A-101',
                priority: 'High',
                status: 'Pending'
            },
            {
                student: students[0]?._id,
                category: 'Room',
                title: 'AC Not Working',
                description: 'The air conditioner in my room is not cooling properly. It makes noise but does not cool.',
                roomNumber: students[0]?.roomNumber || 'A-101',
                priority: 'Medium',
                status: 'In Progress'
            },
            {
                student: students[1]?._id,
                category: 'Cleanliness',
                title: 'Bathroom Cleaning',
                description: 'The common bathroom on 2nd floor needs cleaning. It has not been cleaned for 3 days.',
                roomNumber: students[1]?.roomNumber || 'B-205',
                priority: 'Medium',
                status: 'Pending'
            },
            {
                student: students[1]?._id,
                category: 'Facilities',
                title: 'WiFi Issues',
                description: 'WiFi connection is very slow in the study area. Unable to attend online classes properly.',
                roomNumber: students[1]?.roomNumber || 'B-205',
                priority: 'High',
                status: 'Resolved',
                adminNotes: 'WiFi router has been reset. Connection should be stable now.',
                resolvedAt: new Date(),
                resolvedBy: students[0]?._id // Assuming admin resolves
            },
            {
                student: students[2]?._id,
                category: 'Other',
                title: 'Water Supply Issue',
                description: 'Water supply was interrupted yesterday evening from 6 PM to 10 PM.',
                roomNumber: students[2]?.roomNumber || 'C-301',
                priority: 'Low',
                status: 'Pending'
            }
        ];

        // Clear existing complaint data
        await HostelComplaint.deleteMany({});
        console.log('Cleared existing complaint data');

        // Insert sample complaints
        const createdComplaints = await HostelComplaint.insertMany(sampleComplaints);
        console.log(`Created ${createdComplaints.length} sample complaints:`);
        
        createdComplaints.forEach((complaint, index) => {
            console.log(`\n${index + 1}. ${complaint.title}`);
            console.log(`   Category: ${complaint.category}`);
            console.log(`   Priority: ${complaint.priority}`);
            console.log(`   Status: ${complaint.status}`);
            console.log(`   Room: ${complaint.roomNumber}`);
            console.log(`   Description: ${complaint.description.substring(0, 50)}...`);
        });

        console.log('\n✅ Sample complaint data created successfully!');
        console.log('\n📋 API Endpoints:');
        console.log('- Student complaints: GET http://localhost:5000/api/hostel/complaints (requires student auth)');
        console.log('- Admin complaints: GET http://localhost:5000/api/hostel/admin/complaints (requires admin auth)');
        console.log('- Create complaint: POST http://localhost:5000/api/hostel/complaints (requires student auth)');
        console.log('- Update complaint: PUT http://localhost:5000/api/hostel/complaints/:id (requires admin auth)');

    } catch (error) {
        console.error('❌ Error creating sample complaints:', error);
    } finally {
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB');
    }
}

createSampleComplaints();
