const sqlite3 = require('sqlite3').verbose();
const mongoose = require('mongoose');
const User = require('./models/User');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/hospitalManagement', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('✅ MongoDB connected'))
.catch(err => console.error('MongoDB connection error:', err));

// Connect to SQLite database
const dbPath = './database.sqlite';
const db = new sqlite3.Database(dbPath);

// Function to migrate users
function migrateUsers() {
  return new Promise((resolve, reject) => {
    db.all('SELECT * FROM users', async (err, rows) => {
      if (err) {
        reject(err);
        return;
      }

      console.log(`Found ${rows.length} users to migrate`);

      for (const row of rows) {
        try {
          // Check if user already exists in MongoDB
          const existingUser = await User.findOne({ email: row.email });
          
          if (!existingUser) {
            const user = new User({
              name: row.name,
              email: row.email,
              password: row.password,
              role: row.role,
              phone: row.phone,
              address: {
                street: row.address_street,
                city: row.address_city,
                state: row.address_state,
                zipCode: row.address_zipCode
              },
              dateOfBirth: row.dateOfBirth,
              emergencyContact: {
                name: row.emergencyContact_name,
                phone: row.emergencyContact_phone,
                relationship: row.emergencyContact_relationship
              },
              createdAt: new Date(row.createdAt),
              updatedAt: new Date(row.updatedAt)
            });

            await user.save();
            console.log(`Migrated user: ${row.email}`);
          } else {
            console.log(`User already exists: ${row.email}`);
          }
        } catch (error) {
          console.error(`Error migrating user ${row.email}:`, error);
        }
      }

      resolve();
    });
  });
}

// Run migration
async function runMigration() {
  try {
    await migrateUsers();
    console.log('✅ Migration completed successfully');
  } catch (error) {
    console.error('❌ Migration failed:', error);
  } finally {
    db.close();
    mongoose.connection.close();
  }
}

runMigration();
