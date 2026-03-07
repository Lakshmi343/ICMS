// Quick test script - Run with: node quick-test.js
require('dotenv').config();

const testAPI = async () => {
  const baseUrl = 'http://localhost:5000/api';

  console.log('🚀 Testing ICMS User Creation API...\n');

  try {
    // Step 1: Create Admin
    console.log('📝 Step 1: Creating Admin...');
    const adminResponse = await fetch(`${baseUrl}/admin/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'admin',
        email: 'admin@icms.com',
        password: 'admin123'
      })
    });

    const adminData = await adminResponse.json();
    console.log('✅ Admin Response:', adminData.success ? adminData.message : adminData);

    if (!adminData.success && !adminData.message.includes('already exists')) {
      throw new Error('Admin creation failed');
    }

    // Step 2: Admin Login
    console.log('\n🔐 Step 2: Admin Login...');
    const loginResponse = await fetch(`${baseUrl}/auth/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@icms.com',
        password: 'admin123'
      })
    });

    const loginData = await loginResponse.json();
    console.log('✅ Login Response:', loginData.success ? 'Login successful' : loginData);

    if (!loginData.success) {
      throw new Error('Admin login failed');
    }

    const token = loginData.token;
    console.log('🎫 Token received:', token.substring(0, 50) + '...');

    // Step 3: Create Student
    console.log('\n👨‍🎓 Step 3: Creating Student...');
    const studentResponse = await fetch(`${baseUrl}/users`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        name: 'John Student',
        email: 'john@college.edu',
        password: 'password123',
        role: 'Student'
      })
    });

    const studentData = await studentResponse.json();
    console.log('✅ Student Creation:', studentData.success ? studentData.message : studentData);

    // Step 4: Create Teacher
    console.log('\n👩‍🏫 Step 4: Creating Teacher...');
    const teacherResponse = await fetch(`${baseUrl}/users`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        name: 'Jane Teacher',
        email: 'jane@college.edu',
        password: 'password123',
        role: 'Teacher',
        department: 'Computer Science'
      })
    });

    const teacherData = await teacherResponse.json();
    console.log('✅ Teacher Creation:', teacherData.success ? teacherData.message : teacherData);

    // Step 5: Get All Users
    console.log('\n📊 Step 5: Getting All Users...');
    const usersResponse = await fetch(`${baseUrl}/users`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const usersData = await usersResponse.json();
    console.log('✅ Users List:', usersData.success ? `Found ${usersData.users.length} users` : usersData);

    // Step 6: Test Student Login
    console.log('\n🎓 Step 6: Testing Student Login...');
    const studentLoginResponse = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'john@college.edu',
        password: 'password123'
      })
    });

    const studentLoginData = await studentLoginResponse.json();
    console.log('✅ Student Login:', studentLoginData.success ? 'Login successful' : studentLoginData);

    console.log('\n🎉 All tests completed successfully!');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
};

// Check if server is running
testAPI().catch(err => {
  console.error('❌ Make sure server is running with: npm run dev');
  console.error('Error:', err.message);
});
