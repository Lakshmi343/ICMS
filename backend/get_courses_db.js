const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const MONGO_URI = process.env.MONGODB_URI;

mongoose.connect(MONGO_URI)
    .then(async () => {
        const Course = mongoose.model('Course', new mongoose.Schema({}), 'courses');
        const courses = await Course.find({}).limit(5).lean();
        console.log('Courses:', JSON.stringify(courses, null, 2));
        process.exit(0);
    })
    .catch(err => {
        console.error(err);
        process.exit(1);
    });
