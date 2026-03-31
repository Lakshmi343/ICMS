const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const MONGO_URI = process.env.MONGODB_URI;

mongoose.connect(MONGO_URI)
    .then(async () => {
        console.log('Connected to MongoDB');
        const User = mongoose.model('User', new mongoose.Schema({}), 'users');
        const students = await User.find({ role: 'Student' }).limit(5).lean();
        console.log('Sample Students:', JSON.stringify(students, null, 2));
        process.exit(0);
    })
    .catch(err => {
        console.error('Connection error:', err);
        process.exit(1);
    });
