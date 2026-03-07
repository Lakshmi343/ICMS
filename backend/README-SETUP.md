// Run this after MongoDB is started
// node create-sample-data.js

const mongoose = require('mongoose');
const User = require('./models/User');
const Department = require('./models/Department');

console.log('Please ensure MongoDB is running before executing this script!');
console.log('Run: net start MongoDB (as Administrator)');
console.log('Then run: node create-sample-data.js');

// The script will create:
// - 3 departments (CS, IT, EC)
// - 2 teachers (john.smith@icms.edu, sarah.johnson@icms.edu)
// - 5 students (alice.johnson@icms.edu, bob.williams@icms.edu, etc.)

// Login credentials:
// Teacher: john.smith@icms.edu / password123
// Student: alice.johnson@icms.edu / password123
