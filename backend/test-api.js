require('dotenv').config();

// Test API endpoints
const testAPI = async () => {
  const baseUrl = 'http://localhost:5000/api';

  try {
    console.log('🚀 Testing ICMS API...\n');

    // 1. Create Admin
    console.log('1️⃣ Creating Admin...');
    const adminResponse = await fetch(`${baseUrl}/admin/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: 'admin',
        email: 'admin@icms.com',
        password: 'admin123'
      })
    });

    const adminData = await adminResponse.json();
    console.log('Admin Response:', adminData);

    if (adminData.success) {
      console.log('✅ Admin created successfully!\n');

      // 2. Admin Login
      console.log('2️⃣ Admin Login...');
      const loginResponse = await fetch(`${baseUrl}/auth/admin/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: 'admin@icms.com',
          password: 'admin123'
        })
      });

      const loginData = await loginResponse.json();
      console.log('Login Response:', loginData);

      if (loginData.success) {
        console.log('✅ Admin login successful!\n');
        const token = loginData.token;

        // 3. Create User
        console.log('3️⃣ Creating Student User...');
        const userResponse = await fetch(`${baseUrl}/users`, {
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

        const userData = await userResponse.json();
        console.log('User Creation Response:', userData);

        if (userData.success) {
          console.log('✅ User created successfully!\n');

          // 4. Get All Users
          console.log('4️⃣ Getting All Users...');
          const usersResponse = await fetch(`${baseUrl}/users`, {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });

          const usersData = await usersResponse.json();
          console.log('Users Response:', usersData);
          console.log('✅ All tests completed successfully!');
        } else {
          console.log('❌ User creation failed');
        }
      } else {
        console.log('❌ Admin login failed');
      }
    } else {
      console.log('❌ Admin creation failed');
    }

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
};

// Run test if server is running
testAPI();
