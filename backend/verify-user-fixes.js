const axios = require('axios');

async function verifyFixes() {
    try {
        console.log('🧪 Verifying User Management fixes...\n');

        // Step 1: Login
        console.log('📝 Step 1: Admin login...');
        const loginResponse = await axios.post('http://localhost:5000/api/auth/admin/login', {
            email: 'admin@icms.com',
            password: 'admin123'
        });
        const token = loginResponse.data.token;
        console.log('✅ Logged in successfully.\n');

        // Test 1: Fetch all users (check default filter handling)
        console.log('📋 Test 1: Fetching all users (Checking "All" role filter)...');
        const allUsersResponse = await axios.get('http://localhost:5000/api/users?role=undefined', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        console.log(`✅ Received ${allUsersResponse.data.users.length} users.`);
        if (allUsersResponse.data.users.length > 0) {
            console.log('✅ Default filter (role=undefined) correctly ignored.');
        } else {
            console.log('❌ role=undefined should return all users.');
        }

        // Test 2: Search by name
        if (allUsersResponse.data.users.length > 0) {
            const firstUserName = allUsersResponse.data.users[0].name;
            console.log(`\n📋 Test 2: Searching for user "${firstUserName}"...`);
            const searchResponse = await axios.get(`http://localhost:5000/api/users?search=${encodeURIComponent(firstUserName)}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const found = searchResponse.data.users.some(u => u.name === firstUserName);
            if (found) {
                console.log(`✅ Found user "${firstUserName}" in search results.`);
            } else {
                console.log(`❌ Failed to find user "${firstUserName}" in search results.`);
            }
        }

        // Test 3: Check Department Population
        console.log('\n📋 Test 3: Checking department population...');
        const userWithDept = allUsersResponse.data.users.find(u => u.department);
        if (userWithDept) {
            console.log(`✅ User "${userWithDept.name}" has department structure:`, JSON.stringify(userWithDept.department));
            if (userWithDept.department.name) {
                console.log(`✅ Department name "${userWithDept.department.name}" is populated.`);
            } else {
                console.log('❌ Department name is NOT populated.');
            }
        } else {
            console.log('ℹ️ No user with department found in first page of results to verify population.');
        }

        console.log('\n✨ Verification complete!');

    } catch (error) {
        console.error('❌ Error during verification:', error.response?.data || error.message);
    }
}

verifyFixes();
