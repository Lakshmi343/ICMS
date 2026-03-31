const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const MONGO_URI = process.env.MONGODB_URI;

mongoose.connect(MONGO_URI)
    .then(async () => {
        const DegreeType = mongoose.model('DegreeType', new mongoose.Schema({}), 'degreetypes');
        const degrees = await DegreeType.find({}).lean();
        console.log('Degree Types:', JSON.stringify(degrees, null, 2));
        process.exit(0);
    })
    .catch(err => {
        console.error(err);
        process.exit(1);
    });
