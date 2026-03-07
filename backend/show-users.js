require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Admin = require('./models/Admin');

const showUsers = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB\n');

    // Show admins
    const admins = await Admin.find().select('-password');
    console.log('👑 ADMINS:');
    admins.forEach(admin => {
      console.log(`  Email: ${admin.email}`);
      console.log(`  Username: ${admin.username}`);
      console.log(`  Role: ${admin.role}`);
      console.log(`  Status: Active`);
      console.log('  ---');
    });

    // Show users
    const users = await User.find().select('-password');
    console.log('\n👥 USERS:');
    users.forEach(user => {
      console.log(`  Name: ${user.name}`);
      console.log(`  Email: ${user.email}`);
      console.log(`  Role: ${user.role}`);
      console.log(`  Department: ${user.department || 'N/A'}`);
      console.log(`  Status: ${user.status}`);
      console.log('  ---');
    });

    console.log('\n🔑 LOGIN CREDENTIALS:');
    console.log('Default password for all users: password123');
    console.log('Admin password: admin123');
    
    console.log('\n🌐 LOGIN URLS:');
    console.log('Frontend Login: http://localhost:3000/login');
    console.log('System Setup: http://localhost:3000/setup');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

showUsers();
