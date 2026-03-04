// Quick test script to verify backend connection
// Run with: node test-backend.js

const API_URL = 'http://localhost:8000/api';

async function testBackend() {
  console.log('🔍 Testing backend connection...\n');

  // Test 1: Check if backend is running
  console.log('Test 1: Checking if backend is accessible...');
  try {
    const response = await fetch(`${API_URL}/v1/products/`);
    console.log(`✅ Backend is running! Status: ${response.status}\n`);
  } catch (error) {
    console.log('❌ Backend is NOT running!');
    console.log('   Please start it with: cd backend && python manage.py runserver\n');
    return;
  }

  // Test 2: Try to login with test credentials
  console.log('Test 2: Testing login endpoint...');
  try {
    const response = await fetch(`${API_URL}/v1/auth/login/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'password123'
      })
    });

    const data = await response.json();
    
    if (response.ok) {
      console.log('✅ Login successful!');
      console.log(`   User: ${data.user.name} (${data.user.email})`);
      console.log(`   Token: ${data.token.substring(0, 20)}...`);
    } else {
      console.log('❌ Login failed!');
      console.log(`   Status: ${response.status}`);
      console.log(`   Error: ${data.error?.message || 'Unknown error'}`);
      console.log('\n💡 Tip: Create a test user with:');
      console.log('   cd backend && python manage.py shell');
      console.log('   Then run:');
      console.log('   from accounts.models import User');
      console.log('   User.objects.create_user(email="test@example.com", password="password123", name="Test User")');
    }
  } catch (error) {
    console.log('❌ Error testing login:', error.message);
  }

  console.log('\n✨ Test complete!');
}

testBackend();
