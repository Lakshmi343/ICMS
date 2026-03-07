const axios = require('axios');

async function testProtectedUsers() {
  try {
    console.log('🔐 Testing Protected Users API...\n');

    // First login to get token
    console.log('📝 Step 1: Admin login...');
    const loginResponse = await axios.post('http://localhost:5000/api/auth/admin/login', {
      email: 'admin@icms.com',
      password: 'admin123'
    });
    
    const token = loginResponse.data.token;
    console.log('✅ Got token:', token.substring(0, 50) + '...');
    
    // Now test protected users endpoint
    console.log('\n📋 Step 2: Testing protected users endpoint...');
    const usersResponse = await axios.get('http://localhost:5000/api/users', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('✅ Users API Status:', usersResponse.status);
    console.log('✅ Users Count:', usersResponse.data.users?.length || usersResponse.data.data?.length);
    console.log('✅ Response Keys:', Object.keys(usersResponse.data));
    console.log('✅ Success:', usersResponse.data.success);
    
    if (usersResponse.data.users) {
      console.log('\n👥 Sample Users:');
      usersResponse.data.users.slice(0, 3).forEach((user, index) => {
        console.log(`${index + 1}. ${user.name} (${user.role}) - ${user.email}`);
      });
    }
    
  } catch (error) {
    console.log('❌ Error:', error.response?.data || error.message);
    if (error.response?.status === 404) {
      console.log('🔍 Possible issues:');
      console.log('  - Users route not properly configured');
      console.log('  - Controller method missing');
      console.log('  - Route path mismatch');
    }
  }
}

testProtectedUsers();
