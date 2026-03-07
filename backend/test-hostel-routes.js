// Simple test to check if hostel routes can be loaded
try {
    const hostelRoutes = require('./routes/hostel');
    console.log('✅ Hostel routes loaded successfully');
    console.log('Routes object:', typeof hostelRoutes);
    process.exit(0);
} catch (error) {
    console.error('❌ Error loading hostel routes:', error.message);
    console.error('Stack:', error.stack);
    process.exit(1);
}
