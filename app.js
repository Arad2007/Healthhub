const express = require('express');
const path = require('path');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');

const app = express();
app.use(express.json());

// Serve static files
app.use(express.static(path.join(__dirname)));

// Connect to MongoDB
mongoose.connect('mongodb+srv://alok789032_db_user:AZbauviNvZi449R3@cluster0.eizgjkj.mongodb.net/hospitalManagement')
.then(() => console.log('✅ MongoDB connected'))
.catch(err => console.error('MongoDB connection error:', err));

// Import User model
const User = require('./models/User');

// User Registration
app.post('/register', async (req, res) => {
  try {
    console.log('Registration request:', req.body);
    const { name, email, password, role = 'patient' } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log('User already exists:', email);
      return res.status(400).send('Email already exists');
    }

    // Create new user
    const user = new User({ name, email, password, role });
    console.log('Saving user:', { name, email, role });
    await user.save();
    console.log('User saved successfully:', user._id);

    res.status(201).send('User registered successfully');
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).send('Error creating user: ' + error.message);
  }
});

// User Login
app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).send('Invalid email or password');
    }
    
    // Compare passwords
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).send('Invalid email or password');
    }
    
    // Create JWT token
    const token = jwt.sign({ id: user._id, role: user.role }, 'your_jwt_secret', { expiresIn: '1h' });
    res.json({ token });
  } catch (error) {
    res.status(500).send('Database error');
  }
});

// Import admin controller
const adminController = require('./controllers/adminController');

// Import doctor controller
const doctorController = require('./controllers/doctorController');

// Import patient controller
const patientController = require('./controllers/patientController');

// Import video call controller
const videoCallController = require('./controllers/videoCallController');

// Import emergency controller
const emergencyController = require('./controllers/emergencyController');

// Admin Routes
app.get('/api/admin/dashboard/stats', adminController.authenticateAdmin, adminController.getDashboardStats);
app.get('/api/admin/users', adminController.authenticateAdmin, adminController.getAllUsers);
app.get('/api/admin/users/:id', adminController.authenticateAdmin, adminController.getUserById);
app.put('/api/admin/users/:id', adminController.authenticateAdmin, adminController.updateUser);
app.delete('/api/admin/users/:id', adminController.authenticateAdmin, adminController.deleteUser);
app.get('/api/admin/appointments/recent', adminController.authenticateAdmin, adminController.getRecentAppointments);

// Doctor Routes
app.get('/api/doctor/profile', doctorController.getDoctorProfile);
app.get('/api/doctor/appointments/today', doctorController.getTodayAppointments);
app.get('/api/doctor/appointments/upcoming', doctorController.getUpcomingAppointments);
app.get('/api/doctor/stats', doctorController.getDoctorStats);
app.get('/api/doctor/messages/recent', doctorController.getRecentMessages);
app.get('/api/doctor/emergencies', doctorController.getEmergencyAlerts);
app.get('/api/doctor/notifications', doctorController.getNotifications);
app.get('/api/doctor/notifications/unread', doctorController.getUnreadNotificationsCount);
app.put('/api/doctor/appointments/:id/status', doctorController.updateAppointmentStatus);

// Doctor Messaging Routes
app.post('/api/doctor/messages/send', doctorController.sendMessage);
app.get('/api/doctor/messages/thread/:patientId', doctorController.getMessageThread);
app.put('/api/doctor/messages/read/:patientId', doctorController.markMessagesAsRead);

// Patient Routes
app.get('/api/patient/profile', patientController.getPatientProfile);
app.get('/api/patient/appointments/upcoming', patientController.getUpcomingAppointments);
app.get('/api/patient/messages/recent', patientController.getRecentMessages);
app.get('/api/patient/notifications', patientController.getNotifications);
app.get('/api/patient/notifications/unread', patientController.getUnreadNotificationsCount);
app.post('/api/patient/connect-doctor', patientController.connectWithDoctor);

// Patient Messaging Routes
app.post('/api/messages/send', patientController.sendMessage);
app.get('/api/messages/thread/:doctorId', patientController.getMessageThread);
app.put('/api/messages/read/:doctorId', patientController.markMessagesAsRead);

// Appointment Routes
app.post('/api/appointments/create', patientController.createAppointment);

// Emergency Routes
app.post('/api/emergency/log', emergencyController.logEmergencyCall);
app.get('/api/emergency/history', emergencyController.getEmergencyHistory);
app.get('/api/emergency/all', emergencyController.getAllEmergencyCalls);
app.put('/api/emergency/:id/status', emergencyController.updateEmergencyStatus);

// Video Call Routes
app.post('/api/video-call/initiate', videoCallController.initiateCall);
app.post('/api/video-call/accept/:callId', videoCallController.acceptCall);
app.post('/api/video-call/end/:callId', videoCallController.endCall);
app.get('/api/video-call/details/:callId', videoCallController.getCallDetails);
app.get('/api/video-call/history', videoCallController.getCallHistory);
app.get('/api/video-call/active', videoCallController.getActiveCalls);

// Serve dashboards
app.get('/doctor-dashboard.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'doctor-dashboard.html'));
});

app.get('/patient-dashboard.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'patient-dashboard.html'));
});

app.get('/doctor-connect.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'doctor-connect.html'));
});

app.get('/login.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'login.html'));
});

app.get('/video-call.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'video-call.html'));
});

app.listen(3000, () => {
  console.log('🚀 Server running at http://localhost:3000');
});
