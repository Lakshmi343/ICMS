const mongoose = require('mongoose');
const HostelMenu = require('./models/HostelMenu');
const User = require('./models/User');

// Create sample menu data
async function createSampleMenu() {
    try {
        // Connect to database
        await mongoose.connect('mongodb://localhost:27017/icms', {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });
        console.log('Connected to MongoDB');

        // Find an admin user to use as updatedBy
        const adminUser = await User.findOne({ role: 'admin' });
        if (!adminUser) {
            console.log('No admin user found. Please create an admin user first.');
            return;
        }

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

        // Clear existing menu data
        await HostelMenu.deleteMany({});
        console.log('Cleared existing menu data');

        // Insert sample menu data
        const createdMenu = await HostelMenu.insertMany(sampleMenu);
        console.log(`Created ${createdMenu.length} menu items:`);
        
        createdMenu.forEach(item => {
            console.log(`- ${item.day}: ${item.breakfast}, ${item.lunch}, ${item.dinner}`);
        });

        console.log('\nSample menu data created successfully!');
        console.log('You can now test the API at: GET http://localhost:5000/api/hostel/menu');

    } catch (error) {
        console.error('Error creating sample menu:', error);
    } finally {
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB');
    }
}

createSampleMenu();
