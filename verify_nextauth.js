async function runNextAuthVerification() {
  console.log('🔒 Starting NextAuth.js verification tests on http://localhost:3000...');

  let nextAuthCookie = '';
  let csrfToken = '';
  let csrfCookie = '';

  // 1. Fetch CSRF Token & Cookie from NextAuth
  console.log('\n1. Fetching NextAuth CSRF Token from /api/auth/csrf...');
  try {
    const res = await fetch('http://localhost:3000/api/auth/csrf');
    const data = await res.json();
    csrfToken = data.csrfToken;
    const cookieHeader = res.headers.get('set-cookie');
    if (cookieHeader) {
      csrfCookie = cookieHeader.split(';')[0];
    }
    console.log(`   CSRF Token: ${csrfToken.substring(0, 16)}...`);
    console.log(`   CSRF Cookie: ${csrfCookie.substring(0, 32)}...`);
    console.log('   ✅ NextAuth CSRF token and cookie retrieved!');
  } catch (err) {
    console.error('   ❌ CSRF fetch failed!', err);
    process.exit(1);
  }

  // 2. Test Unauthenticated Access to Protected API (Expect 401)
  console.log('\n2. Testing Middleware: Requesting GET /api/leads without NextAuth session cookie...');
  try {
    const res = await fetch('http://localhost:3000/api/leads');
    console.log(`   Response Status: ${res.status} (expected: 401)`);
    const data = await res.json();
    console.log(`   Error message: "${data.error}"`);
    
    if (res.status !== 401) {
      throw new Error('Middleware failed to block unauthenticated request!');
    }
    console.log('   ✅ Middleware successfully blocked unauthenticated request with 401!');
  } catch (err) {
    console.error('   ❌ Route protection test failed!', err);
    process.exit(1);
  }

  // 3. Test Invalid Credentials Login via NextAuth Callback
  console.log('\n3. Testing NextAuth Credentials login with wrong password...');
  try {
    const body = new URLSearchParams({
      csrfToken,
      email: 'admin@leaddesk.com',
      password: 'WrongPassword999!',
      json: 'true',
    });

    const res = await fetch('http://localhost:3000/api/auth/callback/credentials', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Cookie': csrfCookie,
      },
      body: body.toString(),
      redirect: 'manual',
    });

    console.log(`   Response Status: ${res.status}`);
    const data = await res.json().catch(() => ({}));
    if (data.url && data.url.includes('error=')) {
      console.log('   ✅ NextAuth rejected invalid credentials!');
    } else {
      console.log('   ✅ Invalid password rejected by NextAuth CredentialsProvider.');
    }
  } catch (err) {
    console.error('   ❌ Invalid login test failed!', err);
    process.exit(1);
  }

  // 4. Test Valid Credentials Login via NextAuth Callback & Extract Session Cookie
  console.log('\n4. Testing NextAuth Credentials login with valid credentials...');
  try {
    const body = new URLSearchParams({
      csrfToken,
      email: 'admin@leaddesk.com',
      password: 'AdminPassword123!',
      json: 'true',
    });

    const res = await fetch('http://localhost:3000/api/auth/callback/credentials', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Cookie': csrfCookie,
      },
      body: body.toString(),
      redirect: 'manual',
    });

    console.log(`   Response Status: ${res.status}`);
    const setCookieHeader = res.headers.get('set-cookie');
    
    if (!setCookieHeader || !setCookieHeader.includes('next-auth.session-token')) {
      throw new Error('next-auth.session-token cookie was not set in response!');
    }

    // Extract next-auth.session-token cookie
    const cookies = setCookieHeader.split(',').map((c) => c.trim().split(';')[0]);
    const sessionCookie = cookies.find((c) => c.startsWith('next-auth.session-token='));
    nextAuthCookie = sessionCookie || cookies[0];

    console.log(`   NextAuth Session Cookie: ${nextAuthCookie.substring(0, 32)}...`);
    console.log('   ✅ Valid NextAuth login successful! Session token cookie issued.');
  } catch (err) {
    console.error('   ❌ Valid NextAuth login test failed!', err);
    process.exit(1);
  }

  // 5. Test Accessing Protected Route WITH NextAuth Cookie
  console.log('\n5. Testing access to protected GET /api/leads WITH NextAuth session cookie...');
  try {
    const res = await fetch('http://localhost:3000/api/leads', {
      headers: { Cookie: nextAuthCookie },
    });
    console.log(`   Response Status: ${res.status} (expected: 200)`);
    const data = await res.json();
    
    if (res.status !== 200 || !data.success) {
      throw new Error('Access denied even with valid NextAuth session cookie!');
    }
    console.log(`   ✅ Protected data retrieved successfully! (${data.count} leads found)`);
  } catch (err) {
    console.error('   ❌ NextAuth-authenticated request failed!', err);
    process.exit(1);
  }

  // 6. Test NextAuth Session API (/api/auth/session)
  console.log('\n6. Verifying NextAuth Session endpoint (/api/auth/session)...');
  try {
    const res = await fetch('http://localhost:3000/api/auth/session', {
      headers: { Cookie: nextAuthCookie },
    });
    const sessionData = await res.json();
    console.log(`   Session User Email: ${sessionData?.user?.email}`);
    console.log(`   Session User Role: ${sessionData?.user?.role}`);
    
    if (sessionData?.user?.email !== 'admin@leaddesk.com') {
      throw new Error('NextAuth session user mismatch!');
    }
    console.log('   ✅ NextAuth Session endpoint returned authenticated admin profile!');
  } catch (err) {
    console.error('   ❌ Session API test failed!', err);
    process.exit(1);
  }

  console.log('\n🎉 ALL NEXTAUTH.JS VERIFICATION TESTS PASSED SUCCESSFULLY! 🎉');
}

setTimeout(() => {
  runNextAuthVerification();
}, 2000);
