const mongoose = require('mongoose');
const User = require('./models/User');
const Appointment = require('./models/Appointment');
const MedicalHistory = require('./models/MedicalHistory');
const Doctor = require('./models/Doctor');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/hospitalManagement')
  .then(() => console.log('✅ MongoDB connected for testing'))
  .catch(err => console.error('MongoDB connection error:', err));

async function testDatabase() {
  try {
    console.log('🧪 Testing Database Operations...\n');

    // Test 1: Count existing users
    const userCount = await User.countDocuments();
    console.log(`📊 Total users in database: ${userCount}`);

    // Test 2: List all users
    const users = await User.find().select('-password');
    console.log('\n👥 Users in the system:');
    users.forEach(user => {
      console.log(`- ${user.name} (${user.email}) - Role: ${user.role}`);
    });

    // Test 3: Test user authentication
    const testUser = await User.findOne({ email: 'patient@example.com' });
    if (testUser) {
      const passwordMatch = await testUser.comparePassword('password123'); // Assuming this was the password
      console.log(`\n🔐 Password test for patient@example.com: ${passwordMatch ? '✅ Match' : '❌ No match'}`);
    }

    // Test 4: Check collections
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('\n🗄️  Collections in database:');
    collections.forEach(collection => {
      console.log(`- ${collection.name}`);
    });

    console.log('\n✅ All database tests completed successfully!');
    console.log('\n📋 Database Structure Summary:');
    console.log('   - Users collection: Stores patient/doctor/admin information');
    console.log('   - Appointments collection: Manages appointment scheduling');
    console.log('   - MedicalHistory collection: Tracks patient medical records');
    console.log('   - Doctors collection: Stores doctor-specific information');

  } catch (error) {
    console.error('❌ Database test failed:', error);
  } finally {
    mongoose.connection.close();
  }
}

testDatabase();
