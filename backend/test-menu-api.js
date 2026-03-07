const mongoose = require('mongoose');
const HostelMenu = require('./models/HostelMenu');

// Test the menu API directly
async function testMenuAPI() {
    try {
        // Connect to database
        await mongoose.connect('mongodb://localhost:27017/icms', {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });
        console.log('Connected to MongoDB');

        // Test the same query as the API
        const menu = await HostelMenu.find({ isActive: true }).sort({ 
            createdAt: -1 
        });
        
        console.log('Found menu items:', menu.length);
        
        // Get the latest menu for each day (same logic as API)
        const weeklyMenu = {};
        const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
        
        days.forEach(day => {
            const dayMenu = menu.find(item => item.day === day);
            weeklyMenu[day] = dayMenu || null;
        });

        console.log('Weekly menu structure:');
        console.log(JSON.stringify(weeklyMenu, null, 2));

        // Test API response format
        const apiResponse = {
            success: true,
            data: weeklyMenu
        };
        
        console.log('\nAPI Response format:');
        console.log(JSON.stringify(apiResponse, null, 2));

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB');
    }
}

testMenuAPI();
