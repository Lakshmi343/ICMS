require('dotenv').config();
const mongoose = require('mongoose');
const Admin = require('./models/Admin');

const resetAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    let admin = await Admin.findOne({ email: 'admin@icms.com' });
    if (!admin) {
      admin = new Admin({
        username: 'admin',
        email: 'admin@icms.com',
        role: 'SuperAdmin'
      });
    }
    
    admin.password = 'admin123';
    await admin.save();

    console.log('Admin password reset to: admin123');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

resetAdmin();
