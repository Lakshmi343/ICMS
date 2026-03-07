const axios = require('axios');

// Test endpoints to see what's available
const testEndpoints = async () => {
    const baseURL = 'http://localhost:5000/api';
    
    console.log('Testing API endpoints...\n');
    
    // Test without authentication first
    const endpoints = [
        '/health',
        '/academic/departments',
        '/academic/courses',
        '/users/role/Student',
        '/fee/structures',
        '/fee/statistics',
        '/fee/payments'
    ];
    
    for (const endpoint of endpoints) {
        try {
            console.log(`Testing ${endpoint}...`);
            const response = await axios.get(`${baseURL}${endpoint}`);
            console.log(`✅ ${endpoint} - Status: ${response.status}`);
        } catch (error) {
            if (error.response) {
                console.log(`❌ ${endpoint} - Status: ${error.response.status} - ${error.response.data.message || 'Unknown error'}`);
            } else if (error.code === 'ECONNREFUSED') {
                console.log(`❌ ${endpoint} - Connection refused (server not running?)`);
                break;
            } else {
                console.log(`❌ ${endpoint} - Error: ${error.message}`);
            }
        }
    }
};

testEndpoints().catch(console.error);
