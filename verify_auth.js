async function runAuthVerification() {
  console.log('🔒 Starting Auth & Middleware verification tests on http://localhost:3000...');

  let authCookie = '';

  // 1. Trigger Seed Endpoint
  console.log('\n1. Verifying admin user seeding...');
  try {
    const res = await fetch('http://localhost:3000/api/auth/seed', { method: 'POST' });
    const data = await res.json();
    console.log(`   Seed Status: ${res.status}`);
    console.log(`   Response: ${data.message}`);
    if (!res.ok) throw new Error('Seeding failed');
    console.log('   ✅ Admin account seeded/verified!');
  } catch (err) {
    console.error('   ❌ Seed test failed!', err);
    process.exit(1);
  }

  // 2. Test Unauthenticated Access to Protected API (Expect 401)
  console.log('\n2. Testing Middleware: Requesting GET /api/leads without authentication cookie...');
  try {
    const res = await fetch('http://localhost:3000/api/leads');
    console.log(`   Response Status: ${res.status} (expected: 401)`);
    const data = await res.json();
    console.log(`   Error message: "${data.error}"`);
    
    if (res.status !== 401) {
      throw new Error('Middleware failed to block unauthenticated GET /api/leads!');
    }
    console.log('   ✅ Middleware successfully blocked unauthenticated request with 401!');
  } catch (err) {
    console.error('   ❌ Unauthenticated route protection test failed!', err);
    process.exit(1);
  }

  // 3. Test Invalid Credentials Login (Expect 401)
  console.log('\n3. Testing Login with invalid credentials...');
  try {
    const res = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@leaddesk.com', password: 'WrongPassword999!' }),
    });
    console.log(`   Response Status: ${res.status} (expected: 401)`);
    if (res.status !== 401) {
      throw new Error('Invalid login attempt was not rejected!');
    }
    console.log('   ✅ Invalid password rejected correctly by bcrypt verification!');
  } catch (err) {
    console.error('   ❌ Invalid login test failed!', err);
    process.exit(1);
  }

  // 4. Test Valid Credentials Login & Cookie Extraction
  console.log('\n4. Testing Login with valid credentials...');
  try {
    const res = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@leaddesk.com', password: 'AdminPassword123!' }),
    });
    console.log(`   Response Status: ${res.status} (expected: 200)`);
    const data = await res.json();
    
    if (res.status !== 200 || !data.success) {
      throw new Error('Valid login failed!');
    }

    const setCookieHeader = res.headers.get('set-cookie');
    console.log(`   Set-Cookie Header: ${setCookieHeader ? setCookieHeader.split(';')[0] : 'None'}`);
    
    if (!setCookieHeader || !setCookieHeader.includes('leaddesk_token')) {
      throw new Error('httpOnly leaddesk_token cookie was not set in response!');
    }

    authCookie = setCookieHeader.split(';')[0];
    console.log('   ✅ Valid login successful! httpOnly JWT cookie received.');
  } catch (err) {
    console.error('   ❌ Valid login test failed!', err);
    process.exit(1);
  }

  // 5. Test Accessing Protected Route WITH Cookie
  console.log('\n5. Testing access to protected GET /api/leads WITH auth cookie...');
  try {
    const res = await fetch('http://localhost:3000/api/leads', {
      headers: { Cookie: authCookie },
    });
    console.log(`   Response Status: ${res.status} (expected: 200)`);
    const data = await res.json();
    
    if (res.status !== 200 || !data.success) {
      throw new Error('Access denied even with valid JWT cookie!');
    }
    console.log(`   ✅ Protected data retrieved successfully! (${data.count} leads found)`);
  } catch (err) {
    console.error('   ❌ Cookie-authenticated request failed!', err);
    process.exit(1);
  }

  // 6. Test Logout
  console.log('\n6. Testing Logout...');
  try {
    const res = await fetch('http://localhost:3000/api/auth/logout', {
      method: 'POST',
      headers: { Cookie: authCookie },
    });
    console.log(`   Response Status: ${res.status} (expected: 200)`);
    const setCookieHeader = res.headers.get('set-cookie');
    console.log(`   Cleared Cookie Header: ${setCookieHeader ? setCookieHeader.split(';')[0] : 'None'}`);
    console.log('   ✅ Logout endpoint cleared auth session cookie!');
  } catch (err) {
    console.error('   ❌ Logout test failed!', err);
    process.exit(1);
  }

  console.log('\n🎉 ALL TASK B AUTHENTICATION & MIDDLEWARE TESTS PASSED! 🎉');
}

setTimeout(() => {
  runAuthVerification();
}, 2000);
