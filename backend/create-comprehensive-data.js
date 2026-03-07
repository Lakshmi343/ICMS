const mongoose = require('mongoose');
const HostelAnnouncement = require('./models/HostelAnnouncement');
const HostelComplaint = require('./models/HostelComplaint');
const User = require('./models/User');

// Create comprehensive sample data for announcements and complaints
async function createComprehensiveData() {
    try {
        // Connect to database
        await mongoose.connect('mongodb://localhost:27017/icms', {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });
        console.log('Connected to MongoDB');

        // Find admin and students
        const admin = await User.findOne({ role: 'admin' });
        const students = await User.find({ role: 'student' }).limit(5);
        
        console.log(`Found ${students.length} students and admin: ${admin?.name || 'None'}`);

        if (students.length === 0 || !admin) {
            console.log('❌ Missing admin or students. Please create users first.');
            return;
        }

        // Clear existing data
        await HostelAnnouncement.deleteMany({});
        await HostelComplaint.deleteMany({});
        console.log('Cleared existing announcements and complaints');

        // Sample announcements (visible to all students)
        const sampleAnnouncements = [
            {
                title: 'Welcome to Hostel Life',
                message: 'Dear students, welcome to our hostel! We are committed to providing you with a comfortable and safe living environment. Please familiarize yourself with hostel rules and regulations.',
                type: 'General',
                priority: 'Medium',
                postedBy: admin._id,
                expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days
                isActive: true
            },
            {
                title: 'Mess Menu Update',
                message: 'This week we have introduced new items in the mess menu. Special dishes include: Paneer Butter Masala on Wednesday and Chinese cuisine on Saturday. Enjoy your meals!',
                type: 'Food',
                priority: 'High',
                postedBy: admin._id,
                expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
                isActive: true
            },
            {
                title: 'Maintenance Schedule',
                message: 'Water supply will be interrupted on Saturday from 10 AM to 2 PM for routine maintenance. Please store water accordingly. We apologize for the inconvenience.',
                type: 'Maintenance',
                priority: 'High',
                postedBy: admin._id,
                expiresAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days
                isActive: true
            },
            {
                title: 'Holiday Notice - Diwali',
                message: 'Hostel mess will remain closed from October 24th to October 26th for Diwali celebrations. Students are requested to make alternative arrangements. Wishing everyone a happy Diwali!',
                type: 'Holiday',
                priority: 'Medium',
                postedBy: admin._id,
                expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
                isActive: true
            },
            {
                title: 'Emergency Contact Numbers',
                message: 'In case of any emergency, please contact: Warden - 9876543210, Security - 9876543211, Medical Emergency - 108, Fire Brigade - 101. Save these numbers for quick access.',
                type: 'Emergency',
                priority: 'Urgent',
                postedBy: admin._id,
                expiresAt: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000), // 180 days
                isActive: true
            },
            {
                title: 'WiFi Password Update',
                message: 'Hostel WiFi password has been updated. New password: ICMS@2024. Please update your devices. For connection issues, contact IT support at it.support@icms.edu',
                type: 'General',
                priority: 'Medium',
                postedBy: admin._id,
                expiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days
                isActive: true
            }
        ];

        // Sample complaints (each student has their own complaints)
        const sampleComplaints = [
            {
                student: students[0]._id,
                category: 'Food',
                title: 'Food Quality Issue',
                description: 'The food served in mess today was not fresh. The rice was undercooked and vegetables were stale. Please look into this matter urgently.',
                roomNumber: students[0].roomNumber || 'A-101',
                priority: 'High',
                status: 'Pending',
                createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) // 2 days ago
            },
            {
                student: students[0]._id,
                category: 'Room',
                title: 'AC Not Working',
                description: 'The air conditioner in my room A-101 is not cooling properly. It makes unusual noise but does not cool the room. This is affecting my studies.',
                roomNumber: students[0].roomNumber || 'A-101',
                priority: 'Medium',
                status: 'In Progress',
                createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
            },
            {
                student: students[1]._id,
                category: 'Cleanliness',
                title: 'Bathroom Cleaning Required',
                description: 'The common bathroom on 2nd floor has not been cleaned for 4 days. There is water accumulation and hygiene issues. Please arrange cleaning immediately.',
                roomNumber: students[1].roomNumber || 'B-205',
                priority: 'High',
                status: 'Pending',
                createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) // 1 day ago
            },
            {
                student: students[1]._id,
                category: 'Facilities',
                title: 'WiFi Connection Issues',
                description: 'WiFi connection in study area is very slow and disconnects frequently. Unable to attend online classes properly. Please check the router.',
                roomNumber: students[1].roomNumber || 'B-205',
                priority: 'Medium',
                status: 'Resolved',
                createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
                resolvedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
                resolvedBy: admin._id,
                adminNotes: 'WiFi router has been replaced. Connection should now be stable. Please report if issues persist.'
            },
            {
                student: students[2]._id,
                category: 'Other',
                title: 'Water Supply Problem',
                description: 'Water supply was interrupted yesterday evening from 6 PM to 11 PM without any prior notice. This caused inconvenience to all students.',
                roomNumber: students[2].roomNumber || 'C-301',
                priority: 'Low',
                status: 'Pending',
                createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) // 3 days ago
            },
            {
                student: students[2]._id,
                category: 'Food',
                title: 'Mess Timing Issue',
                description: 'Breakfast was served late today (8:30 AM instead of 7:30 AM). Many students had to leave for classes without breakfast.',
                roomNumber: students[2].roomNumber || 'C-301',
                priority: 'Medium',
                status: 'In Progress',
                createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), // 4 days ago
            },
            {
                student: students[3]._id,
                category: 'Room',
                title: 'Electrical Problem',
                description: 'Power socket near study table is not working. Unable to charge laptop and study properly. Need immediate attention.',
                roomNumber: students[3].roomNumber || 'D-102',
                priority: 'High',
                status: 'Pending',
                createdAt: new Date() // Today
            },
            {
                student: students[4]._id,
                category: 'Cleanliness',
                title: 'Garbage Collection',
                description: 'Garbage has not been collected from our floor for 3 days. This is creating unhygienic conditions and bad odor.',
                roomNumber: students[4].roomNumber || 'E-201',
                priority: 'Medium',
                status: 'Rejected',
                createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000), // 6 days ago
                resolvedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
                resolvedBy: admin._id,
                adminNotes: 'Garbage collection is done on alternate days. Schedule has been communicated to all students.'
            }
        ];

        // Insert announcements
        const createdAnnouncements = await HostelAnnouncement.insertMany(sampleAnnouncements);
        console.log(`✅ Created ${createdAnnouncements.length} announcements:`);
        
        createdAnnouncements.forEach((announcement, index) => {
            console.log(`   ${index + 1}. ${announcement.title} (${announcement.type}, ${announcement.priority})`);
        });

        // Insert complaints
        const createdComplaints = await HostelComplaint.insertMany(sampleComplaints);
        console.log(`\n✅ Created ${createdComplaints.length} complaints:`);
        
        createdComplaints.forEach((complaint, index) => {
            const student = students.find(s => s._id.toString() === complaint.student.toString());
            console.log(`   ${index + 1}. ${complaint.title} - ${student?.name || 'Unknown'} (${complaint.category}, ${complaint.status})`);
        });

        console.log('\n🎯 System Features Implemented:');
        console.log('✅ Announcements: Visible to ALL students');
        console.log('✅ Complaints: Each student sees only THEIR complaints');
        console.log('✅ Admin Dashboard: Shows ALL complaints with student details');
        console.log('✅ Admin Functions: View, update status, respond to complaints');

        console.log('\n📋 API Endpoints:');
        console.log('📢 Announcements:');
        console.log('   - GET /api/hostel/announcements (Public - all students can see)');
        console.log('   - POST /api/hostel/announcements (Admin only)');
        console.log('   - PUT /api/hostel/announcements/:id (Admin only)');
        console.log('   - DELETE /api/hostel/announcements/:id (Admin only)');
        
        console.log('\n🗂️  Complaints:');
        console.log('   - GET /api/hostel/complaints (Student - only their complaints)');
        console.log('   - POST /api/hostel/complaints (Student - create complaint)');
        console.log('   - GET /api/hostel/admin/complaints (Admin - all complaints)');
        console.log('   - PUT /api/hostel/complaints/:id (Admin - update status)');

        console.log('\n🚀 Next Steps:');
        console.log('1. Login as student: Check announcements and personal complaints');
        console.log('2. Login as admin: Manage announcements and all student complaints');
        console.log('3. Test complaint creation and status updates');

    } catch (error) {
        console.error('❌ Error creating data:', error);
    } finally {
        await mongoose.disconnect();
        console.log('\nDisconnected from MongoDB');
    }
}

createComprehensiveData();
