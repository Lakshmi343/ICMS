require('dotenv').config();
const mongoose = require('mongoose');

async function fix() {
    await mongoose.connect(process.env.MONGODB_URI);
    try {
        await mongoose.connection.collection('feepayments').dropIndex('payments.receiptNumber_1');
        console.log('Index dropped successfully');
    } catch (err) {
        console.log('Error dropping index:', err.message);
    }
    mongoose.connection.close();
}

fix();
