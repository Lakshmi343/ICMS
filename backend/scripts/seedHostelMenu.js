require('dotenv').config();
const mongoose = require('mongoose');
const HostelMenu = require('../models/HostelMenu');
const Admin = require('../models/Admin');
const User = require('../models/User');

const seedMenu = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        let admin = await Admin.findOne();
        let user = await User.findOne();

        let updatedBy = admin?._id || user?._id || new mongoose.Types.ObjectId();

        const menuData = [
            {
                day: 'Monday',
                breakfast: 'Poha, Jalebi, Tea/Coffee',
                lunch: 'Dal Tadka, Rice, Roti, Aloo Gobi, Salad',
                dinner: 'Paneer Butter Masala, Roti, Rice, Gulab Jamun',
                snacks: 'Samosa, Tea/Coffee'
            },
            {
                day: 'Tuesday',
                breakfast: 'Idli, Sambar, Chutney, Tea/Coffee',
                lunch: 'Rajma, Rice, Roti, Bhindi Masala, Curd',
                dinner: 'Mix Veg, Roti, Dal Fry, Rice, Kheer',
                snacks: 'Veg Patties, Juice'
            },
            {
                day: 'Wednesday',
                breakfast: 'Aloo Paratha, Curd, Pickle, Tea/Coffee',
                lunch: 'Kadhi Pakora, Rice, Roti, Jeera Aloo, Salad',
                dinner: 'Chole, Bhature, Rice, Onion Salad',
                snacks: 'Biscuit, Tea/Coffee'
            },
            {
                day: 'Thursday',
                breakfast: 'Upma, Coconut Chutney, Tea/Coffee',
                lunch: 'Dal Makhani, Rice, Roti, Matar Paneer, Salad',
                dinner: 'Aloo Matar, Roti, Dal, Rice, Rasgulla',
                snacks: 'Bread Pakora, Tea/Coffee'
            },
            {
                day: 'Friday',
                breakfast: 'Puri, Sabzi, Jalebi, Tea/Coffee',
                lunch: 'Dal Fry, Jeera Rice, Roti, Cabbage Peas, Curd',
                dinner: 'Malai Kofta, Roti, Veg Pulao, Gulab Jamun',
                snacks: 'Maggi, Tea/Coffee'
            },
            {
                day: 'Saturday',
                breakfast: 'Masala Dosa, Sambar, Chutney, Tea/Coffee',
                lunch: 'Sambhar, Lemon Rice, Roti, Mix Veg, Papad',
                dinner: 'Pav Bhaji, Tawa Pulao, Onion Salad',
                snacks: 'Bhel Puri, Juice'
            },
            {
                day: 'Sunday',
                breakfast: 'Chole Kulche, Lassi',
                lunch: 'Veg Biryani, Raita, Salan, Salad',
                dinner: 'Dal Tadka, Roti, Jeera Rice, Shahi Paneer, Ice Cream',
                snacks: 'Cutlet, Tea/Coffee'
            }
        ];

        await HostelMenu.deleteMany({});

        const menuWithAdmin = menuData.map(item => ({ ...item, updatedBy, isActive: true }));

        await HostelMenu.insertMany(menuWithAdmin);

        console.log('Hostel menu seeded successfully!');
    } catch (error) {
        console.error('Error seeding menu:', error);
    } finally {
        await mongoose.disconnect();
    }
};

seedMenu();
