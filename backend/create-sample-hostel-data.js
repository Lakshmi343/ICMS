const mongoose = require('mongoose');
const HostelMenu = require('./models/HostelMenu');
const HostelAnnouncement = require('./models/HostelAnnouncement');
const User = require('./models/User');

// Create sample data for student dashboard
async function createSampleData() {
    try {
        // Connect to database
        await mongoose.connect('mongodb://localhost:27017/icms', {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });
        console.log('Connected to MongoDB');

        // Find an admin user to use as postedBy/updatedBy
        const adminUser = await User.findOne({ role: 'admin' });
        if (!adminUser) {
            console.log('No admin user found. Please create an admin user first.');
            return;
        }
        console.log('Found admin user:', adminUser.name);

        // Sample menu data
        const sampleMenu = [
            {
                day: 'Monday',
                breakfast: 'Idli, Sambar, Chutney',
                lunch: 'Rice, Sambar, Rasam, Vegetable Curry, Curd',
                dinner: 'Chapati, Dal, Mixed Vegetable, Salad',
                snacks: 'Samosa, Tea',
                updatedBy: adminUser._id
            },
            {
                day: 'Tuesday',
                breakfast: 'Dosa, Chutney, Potato Masala',
                lunch: 'Rice, Dal, Palak Paneer, Roti',
                dinner: 'Biryani, Raita, Salad',
                updatedBy: adminUser._id
            },
            {
                day: 'Wednesday',
                breakfast: 'Poha, Jalebi',
                lunch: 'Rice, Sambar, Beans Poriyal, Papad',
                dinner: 'Chapati, Chole, Rice, Salad',
                updatedBy: adminUser._id
            },
            {
                day: 'Thursday',
                breakfast: 'Upma, Banana',
                lunch: 'Rice, Dal, Cauliflower Curry, Roti',
                dinner: 'Vegetable Pulao, Raita, Papad',
                updatedBy: adminUser._id
            },
            {
                day: 'Friday',
                breakfast: 'Sandwich, Tea',
                lunch: 'Rice, Sambar, Ladyfinger Curry, Curd',
                dinner: 'Chapati, Dal Makhani, Rice, Salad',
                updatedBy: adminUser._id
            },
            {
                day: 'Saturday',
                breakfast: 'Puri, Bhaji',
                lunch: 'Rice, Dal, Mixed Vegetable, Papad',
                dinner: 'Chinese Noodles, Manchurian, Soup',
                updatedBy: adminUser._id
            },
            {
                day: 'Sunday',
                breakfast: 'Chole Bhature',
                lunch: 'Special Thali: Rice, Dal, Paneer Butter Masala, Roti, Sweet',
                dinner: 'Pizza, Garlic Bread, Cold Drink',
                updatedBy: adminUser._id
            }
        ];

        // Sample announcements data
        const sampleAnnouncements = [
            {
                title: 'Welcome to Hostel Mess',
                message: 'Dear students, welcome to our hostel mess facility. We are committed to providing you with nutritious and delicious meals. Please follow the mess timings and maintain cleanliness.',
                type: 'General',
                priority: 'Medium',
                postedBy: adminUser._id,
                expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days from now
            },
            {
                title: 'Special Dinner This Sunday',
                message: 'This Sunday we will be serving a special dinner menu including Pizza, Garlic Bread, and Cold Drinks. Join us for this treat!',
                type: 'Food',
                priority: 'High',
                postedBy: adminUser._id,
                expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days from now
            },
            {
                title: 'Maintenance Schedule',
                message: 'Water supply will be interrupted on Saturday from 10 AM to 2 PM for maintenance work. Please store water accordingly.',
                type: 'Maintenance',
                priority: 'High',
                postedBy: adminUser._id,
                expiresAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) // 3 days from now
            },
            {
                title: 'Holiday Notice',
                message: 'Hostel mess will remain closed on the occasion of Republic Day (26th January). Students are requested to make alternative arrangements.',
                type: 'Holiday',
                priority: 'Medium',
                postedBy: adminUser._id,
                expiresAt: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000) // 15 days from now
            },
            {
                title: 'Emergency Contact Numbers',
                message: 'In case of any emergency, please contact: Warden - 9876543210, Security - 9876543211, Hospital - 9876543212',
                type: 'Emergency',
                priority: 'Urgent',
                postedBy: adminUser._id,
                expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000) // 90 days from now
            }
        ];

        // Clear existing data
        await HostelMenu.deleteMany({});
        await HostelAnnouncement.deleteMany({});
        console.log('Cleared existing menu and announcement data');

        // Insert sample menu data
        const createdMenu = await HostelMenu.insertMany(sampleMenu);
        console.log(`Created ${createdMenu.length} menu items:`);
        
        createdMenu.forEach(item => {
            console.log(`- ${item.day}: ${item.breakfast}, ${item.lunch}, ${item.dinner}`);
        });

        // Insert sample announcements
        const createdAnnouncements = await HostelAnnouncement.insertMany(sampleAnnouncements);
        console.log(`\nCreated ${createdAnnouncements.length} announcements:`);
        
        createdAnnouncements.forEach(announcement => {
            console.log(`- ${announcement.title} (${announcement.type}, ${announcement.priority})`);
        });

        console.log('\n✅ Sample data created successfully!');
        console.log('📋 Menu API: GET http://localhost:5000/api/hostel/menu');
        console.log('📢 Announcements API: GET http://localhost:5000/api/hostel/announcements');
        console.log('👤 Student Dashboard: http://localhost:3000/student/hostel-management');

    } catch (error) {
        console.error('❌ Error creating sample data:', error);
    } finally {
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB');
    }
}

createSampleData();
