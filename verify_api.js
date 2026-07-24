async function runApiVerification() {
  console.log('🚀 Starting API integration verification on http://localhost:3000...');

  // Helper for requests
  const req = async (path, method = 'GET', body = null) => {
    const opts = { method, headers: {} };
    if (body) {
      opts.headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(body);
    }
    const res = await fetch(`http://localhost:3000${path}`, opts);
    const data = await res.json();
    return { status: res.status, data };
  };

  // Test 1: Server-side validation check (invalid data)
  console.log('\n1. Testing server-side validation with invalid payload...');
  const invalidPayload = {
    name: 'A', // too short (min 2)
    email: 'not-an-email', // invalid email format
    budgetRange: 'invalid-budget', // not in enum
    message: 'short' // too short (min 10)
  };
  
  try {
    const { status, data } = await req('/api/leads', 'POST', invalidPayload);
    console.log(`   Response status: ${status} (expected: 400)`);
    console.log('   Validation Errors returned:', data.errors);
    
    if (status !== 400 || !data.errors) {
      throw new Error('Server side validation failed to block invalid payload');
    }
    console.log('   ✅ Server-side validation successfully caught and returned all errors!');
  } catch (err) {
    console.error('   ❌ Validation test failed!', err);
    process.exit(1);
  }

  // Test 2: Successful Lead creation
  console.log('\n2. Testing successful Lead creation...');
  const validPayload = {
    name: 'API Integration Test Lead',
    email: 'api-test@leaddesk.com',
    budgetRange: '$10k - $20k',
    message: 'Hello, this is a valid payload submitted during verification testing.'
  };

  let testLeadId;
  try {
    const { status, data } = await req('/api/leads', 'POST', validPayload);
    console.log(`   Response status: ${status} (expected: 201)`);
    if (status !== 201 || !data.success) {
      throw new Error(`Failed to create lead, response: ${JSON.stringify(data)}`);
    }
    testLeadId = data.data._id;
    console.log(`   ✅ Lead successfully created! ID: ${testLeadId}`);
    console.log(`      Status: ${data.data.status} (expected: New)`);
  } catch (err) {
    console.error('   ❌ Lead creation test failed!', err);
    process.exit(1);
  }

  // Test 3: Query Leads and database search filter
  console.log('\n3. Testing list and search functionality...');
  try {
    // Search query q=API Integration
    const { status, data } = await req(`/api/leads?q=API Integration`);
    console.log(`   Search status: ${status} (expected: 200)`);
    console.log(`   Leads found matching query: ${data.count}`);
    
    const found = data.data.find(l => l._id === testLeadId);
    if (!found) {
      throw new Error('Created lead was not returned in search results');
    }
    console.log('   ✅ Search correctly fetched our newly created lead!');
  } catch (err) {
    console.error('   ❌ Search test failed!', err);
    process.exit(1);
  }

  // Test 4: Toggle Status (New -> Contacted)
  console.log('\n4. Testing pipeline status toggles (PATCH)...');
  try {
    const { status, data } = await req(`/api/leads/${testLeadId}`, 'PATCH', { status: 'Contacted' });
    console.log(`   PATCH status: ${status} (expected: 200)`);
    if (status !== 200 || data.data.status !== 'Contacted') {
      throw new Error(`Failed to update status to Contacted. Data: ${JSON.stringify(data)}`);
    }
    console.log('   ✅ Status updated in database to "Contacted"');
  } catch (err) {
    console.error('   ❌ Status toggle test failed!', err);
    process.exit(1);
  }

  // Test 5: Verify status persistence
  console.log('\n5. Verifying status persistence (fetching again)...');
  try {
    const { status, data } = await req('/api/leads');
    const lead = data.data.find(l => l._id === testLeadId);
    if (!lead || lead.status !== 'Contacted') {
      throw new Error(`Status was not persisted. Expected "Contacted", got: ${lead ? lead.status : 'not found'}`);
    }
    console.log(`   ✅ Status persisted as: ${lead.status}`);
  } catch (err) {
    console.error('   ❌ Status persistence test failed!', err);
    process.exit(1);
  }

  console.log('\n🎉 ALL HTTP API INTEGRATION TESTS PASSED SUCCESSFULLY! 🎉');
}

// Small delay to ensure Next.js dev server has finished initializing and routes are mapped
setTimeout(() => {
  runApiVerification();
}, 2000);
