const mongoose = require('mongoose');

// Test API endpoints
async function testAPI() {
    try {
        console.log('🔍 Testing Hostel API Endpoints...\n');
        
        // Test 1: Menu endpoint (public)
        console.log('1. Testing Menu Endpoint (GET /api/hostel/menu)');
        const menuResponse = await fetch('http://localhost:5000/api/hostel/menu');
        console.log('   Status:', menuResponse.status);
        if (menuResponse.ok) {
            const menuData = await menuResponse.json();
            console.log('   ✅ Menu data found:', Object.keys(menuData.data || {}).length, 'days');
        } else {
            console.log('   ❌ Menu endpoint failed:', menuResponse.statusText);
        }

        // Test 2: Announcements endpoint (public)
        console.log('\n2. Testing Announcements Endpoint (GET /api/hostel/announcements)');
        const announcementsResponse = await fetch('http://localhost:5000/api/hostel/announcements');
        console.log('   Status:', announcementsResponse.status);
        if (announcementsResponse.ok) {
            const announcementsData = await announcementsResponse.json();
            console.log('   ✅ Announcements found:', announcementsData.data?.length || 0, 'items');
        } else {
            console.log('   ❌ Announcements endpoint failed:', announcementsResponse.statusText);
        }

        // Test 3: Check if backend is running
        console.log('\n3. Testing Backend Connection');
        const healthResponse = await fetch('http://localhost:5000/api/auth/me', {
            headers: {
                'Authorization': 'Bearer test-token'
            }
        });
        console.log('   Status:', healthResponse.status);
        if (healthResponse.status === 401) {
            console.log('   ✅ Backend is running (auth working correctly)');
        } else {
            console.log('   ⚠️  Backend response unexpected:', healthResponse.statusText);
        }

        console.log('\n📋 Summary:');
        console.log('- Menu API: Public endpoint - should work without authentication');
        console.log('- Announcements API: Public endpoint - should work without authentication');
        console.log('- Complaints API: Requires authentication - needs valid student token');
        console.log('\n💡 Next Steps:');
        console.log('1. If menu/announcements show 404, run: node create-sample-hostel-data.js');
        console.log('2. If complaints fail, check student authentication');
        console.log('3. Check browser console for detailed error messages');

    } catch (error) {
        console.error('❌ API Test Failed:', error.message);
        console.log('\n🔧 Troubleshooting:');
        console.log('1. Ensure backend server is running on port 5000');
        console.log('2. Check MongoDB connection');
        console.log('3. Verify API routes are properly configured');
    }
}

testAPI();
