const mongoose = require('mongoose');

const MONGODB_URI = 'mongodb://localhost:27017/leaddesk_mini';

const LeadSchema = new mongoose.Schema({
  name: String,
  email: String,
  budgetRange: String,
  message: String,
  status: { type: String, default: 'New' }
});

const Lead = mongoose.models.Lead || mongoose.model('Lead', LeadSchema);

async function runVerification() {
  console.log('1. Connecting to local Docker MongoDB...');
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('   ✅ Successfully connected to MongoDB!');
  } catch (err) {
    console.error('   ❌ Connection failed! Make sure your Docker container is running.', err);
    process.exit(1);
  }

  console.log('\n2. Testing data modeling: Creating a test Lead...');
  let testLead;
  try {
    testLead = await Lead.create({
      name: 'Integration Test Bot',
      email: 'test-bot@example.com',
      budgetRange: '$10k - $20k',
      message: 'This is an automated verification lead for testing database operations.'
    });
    console.log(`   ✅ Lead created with ID: ${testLead._id}`);
    console.log(`      Name: ${testLead.name}`);
    console.log(`      Status: ${testLead.status}`);
  } catch (err) {
    console.error('   ❌ Lead creation failed!', err);
    process.exit(1);
  }

  console.log('\n3. Testing status updates: Updating status to "Contacted"...');
  try {
    const updatedLead = await Lead.findByIdAndUpdate(
      testLead._id,
      { status: 'Contacted' },
      { new: true }
    );
    console.log(`   ✅ Lead status successfully updated!`);
    console.log(`      New Status: ${updatedLead.status} (expected: Contacted)`);
    if (updatedLead.status !== 'Contacted') {
      throw new Error('Status was not updated correctly');
    }
  } catch (err) {
    console.error('   ❌ Status update failed!', err);
    process.exit(1);
  }

  console.log('\n4. Cleaning up: Deleting verification test lead...');
  try {
    await Lead.findByIdAndDelete(testLead._id);
    console.log('   ✅ Verification test lead cleaned up successfully.');
  } catch (err) {
    console.error('   ❌ Cleanup failed!', err);
  }

  console.log('\n🎉 ALL INTEGRATION DATABASE TESTS PASSED SUCCESSFULLY! 🎉');
  await mongoose.disconnect();
}

runVerification();
