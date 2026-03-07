require('dotenv').config();
const axios = require('axios');

const API_BASE_URL = 'http://localhost:5000/api';

const testPublicUsersAPI = async () => {
  try {
    console.log('🚀 Testing Public Users API...\n');

    // Test 1: Get all users without authentication
    console.log('📋 Step 1: Getting all users (public endpoint)...');
    try {
      const response = await axios.get(`${API_BASE_URL}/users/all`);
      
      console.log('✅ Response Status:', response.status);
      console.log('✅ Success:', response.data.success);
      console.log('✅ Message:', response.data.message);
      console.log('✅ Total Users:', response.data.count);
      
      if (response.data.success && response.data.data) {
        console.log('\n👥 Users List:');
        response.data.data.forEach((user, index) => {
          console.log(`${index + 1}. ${user.name} (${user.role}) - ${user.email}`);
          console.log(`   Department: ${user.department || 'N/A'}`);
          console.log(`   Status: ${user.status}`);
          console.log(`   Created: ${new Date(user.createdAt).toLocaleDateString()}`);
          console.log('   ---');
        });
      }
    } catch (error) {
      console.log('❌ Error:', error.response?.data || error.message);
    }

    console.log('\n🎯 API Endpoint Information:');
    console.log('URL: GET http://localhost:5000/api/users/all');
    console.log('Authentication: None required');
    console.log('Returns: All users without passwords');
    console.log('Response format:');
    console.log('  {');
    console.log('    "success": true,');
    console.log('    "message": "All users retrieved successfully",');
    console.log('    "data": [users array],');
    console.log('    "count": number_of_users');
    console.log('  }');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
};

// Run the test
testPublicUsersAPI();
