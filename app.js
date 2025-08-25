const express = require('express');
const mongoose = require('mongoose');
const User = require('./models/User'); // make sure this file exists

const app = express();
app.use(express.json());

// Replace with your actual Atlas connection string
mongoose.connect('mongodb+srv://alokuser:Alok%40123@cluster0.mongodb.net/myWebsiteDB?retryWrites=true&w=majority', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log("✅ Connected to MongoDB Atlas"))
.catch(err => console.error("❌ MongoDB connection error:", err));

app.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  const user = new User({ name, email, password });
  await user.save();
  res.send('User registered');
});

app.listen(3000, () => {
  console.log('🚀 Server running at http://localhost:3000');
});