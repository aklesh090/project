const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./models/User');

mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    try {
      const db = mongoose.connection.db;
      
      const users = await db.collection('users').find({ $or: [ { email: null }, { email: '' }, { email: { $exists: false } } ] }).toArray();
      console.log('Found ' + users.length + ' users with empty email');
      
      for (const u of users) {
        const fakeEmail = 'legacy_' + u._id.toString() + '@example.com';
        await db.collection('users').updateOne({ _id: u._id }, { $set: { email: fakeEmail }});
        console.log('Fixed old user:', u.username || u._id);
      }
      
      await User.syncIndexes();
      console.log('Successfully synced new indexes (email_1 created).');
      
    } catch (err) {
      console.error('Error:', err);
    } finally {
      mongoose.disconnect();
    }
  });
