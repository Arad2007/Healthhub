const User = require('../models/User');
const Appointment = require('../models/Appointment');
const Message = require('../models/Message');
const Notification = require('../models/Notification');
const { sendBookingConfirmation } = require('../services/notificationService');

// Get patient profile
const getPatientProfile = async (req, res) => {
  try {
    // In a real app, get patient ID from JWT token
    const patientId = req.user?.id || '507f1f77bcf86cd799439012'; // Mock ID for demo

    const patient = await User.findById(patientId).select('-password');
    if (!patient || patient.role !== 'patient') {
      return res.status(404).json({ error: 'Patient not found' });
    }

    res.json({
      id: patient._id,
      name: patient.name,
      email: patient.email,
      phone: patient.phone,
      dateOfBirth: patient.dateOfBirth,
      address: patient.address,
      avatar: patient.avatar || null
    });
  } catch (error) {
    console.error('Error fetching patient profile:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get patient's upcoming appointments
const getUpcomingAppointments = async (req, res) => {
  try {
    const patientId = req.user?.id || '507f1f77bcf86cd799439012'; // Mock ID for demo

    const appointments = await Appointment.find({
      patient: patientId,
      date: { $gte: new Date() },
      status: { $in: ['scheduled', 'confirmed'] }
    }).populate('doctor', 'name specialization').sort({ date: 1 }).limit(10);

    const formattedAppointments = appointments.map(apt => ({
      id: apt._id,
      doctorName: apt.doctor?.name || 'Doctor',
      specialization: apt.doctor?.specialization || 'General Medicine',
      date: apt.date.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }),
      time: apt.date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      }),
      reason: apt.reason,
      status: apt.status,
      payment: {
        method: apt.payment?.method || 'Not specified',
        amount: apt.payment?.amount || 0,
        status: apt.payment?.status || 'pending',
        transactionId: apt.payment?.transactionId || null
      },
      createdAt: apt.createdAt,
      appointmentId: apt._id.toString().toUpperCase()
    }));

    res.json(formattedAppointments);
  } catch (error) {
    console.error('Error fetching upcoming appointments:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get patient's recent messages
const getRecentMessages = async (req, res) => {
  try {
    const patientId = req.user?.id || '507f1f77bcf86cd799439012'; // Mock ID for demo

    // Get recent conversations for the patient
    const conversations = await Message.getRecentConversations(patientId, 10);

    // Format the response
    const formattedMessages = conversations.map(conv => ({
      doctorId: conv.userId,
      doctorName: conv.userName,
      lastMessage: conv.lastMessage,
      timeAgo: getTimeAgo(conv.lastMessageTime),
      unreadCount: conv.unreadCount
    }));

    res.json(formattedMessages);
  } catch (error) {
    console.error('Error fetching recent messages:', error);
    // Fallback to mock data
    const mockMessages = [
      {
        doctorId: '507f1f77bcf86cd799439011',
        doctorName: 'Smith',
        lastMessage: 'Please take your medication as prescribed.',
        timeAgo: '2 hours ago',
        unreadCount: 1
      },
      {
        doctorId: '507f1f77bcf86cd799439013',
        doctorName: 'Johnson',
        lastMessage: 'Your test results look good.',
        timeAgo: '1 day ago',
        unreadCount: 0
      }
    ];
    res.json(mockMessages);
  }
};

// Get patient's notifications
const getNotifications = async (req, res) => {
  try {
    const patientId = req.user?.id || '507f1f77bcf86cd799439012'; // Mock ID for demo

    const notifications = await Notification.find({ recipient: patientId })
      .populate('sender', 'name')
      .sort({ createdAt: -1 })
      .limit(20);

    const formattedNotifications = notifications.map(notif => ({
      id: notif._id,
      title: notif.title,
      message: notif.message,
      time: getTimeAgo(notif.createdAt),
      read: notif.isRead,
      type: notif.type,
      priority: notif.priority
    }));

    res.json(formattedNotifications);
  } catch (error) {
    console.error('Error fetching notifications:', error);
    // Fallback to mock data
    const mockNotifications = [
      {
        id: 'notif_001',
        title: 'Appointment Confirmed',
        message: 'Your appointment with Dr. Smith has been confirmed for tomorrow at 2:00 PM',
        time: '1 hour ago',
        read: false
      },
      {
        id: 'notif_002',
        title: 'New Message',
        message: 'Dr. Johnson sent you a message regarding your test results',
        time: '3 hours ago',
        read: false
      }
    ];
    res.json(mockNotifications);
  }
};

// Get unread notifications count
const getUnreadNotificationsCount = async (req, res) => {
  try {
    const patientId = req.user?.id || '507f1f77bcf86cd799439012'; // Mock ID for demo

    const unreadCount = await Notification.getUnreadCount(patientId);
    res.json({ count: unreadCount });
  } catch (error) {
    console.error('Error fetching unread notifications count:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Connect with doctor
const connectWithDoctor = async (req, res) => {
  try {
    console.log('Connect with doctor request:', req.body);
    const { symptoms, urgency, department, contactPhone, doctorId } = req.body;
    const patientId = req.user?.id || '507f1f77bcf86cd799439012'; // Mock ID for demo
    console.log('Patient ID:', patientId);

    // Find the specified doctor if doctorId provided, else find available doctor based on department and urgency
    let doctor = null;
    if (doctorId) {
      doctor = await User.findById(doctorId);
      if (!doctor || doctor.role !== 'doctor') {
        return res.status(404).json({ error: 'Selected doctor not found' });
      }
    } else {
      let doctorQuery = { role: 'doctor' };
      if (department) {
        doctorQuery.specialization = department;
      }
      console.log('Doctor query:', doctorQuery);
      doctor = await User.findOne(doctorQuery);
    }

    console.log('Found doctor:', doctor ? doctor.name : 'None');
    if (!doctor) {
      return res.status(404).json({ error: 'No available doctors found' });
    }

    // Create a message to the doctor
    const message = new Message({
      sender: patientId,
      receiver: doctor._id,
      content: `Patient requesting connection: ${symptoms}. Urgency: ${urgency}. Contact: ${contactPhone}`,
      messageType: 'appointment_request'
    });
    console.log('Saving message...');
    await message.save();
    console.log('Message saved:', message._id);

    // Create notification for the doctor
    const patient = await User.findById(patientId);
    console.log('Patient found:', patient ? patient.name : 'None');
    const notification = new Notification({
      recipient: doctor._id,
      sender: patientId,
      title: 'New Patient Connection Request',
      message: `Patient ${patient ? patient.name : 'Unknown'} is requesting to connect. Urgency: ${urgency}`,
      type: 'appointment_booked',
      relatedId: message._id,
      relatedModel: 'Message',
      priority: urgency === 'emergency' ? 'urgent' : urgency === 'high' ? 'medium' : 'low'
    });
    console.log('Saving notification...');
    await notification.save();
    console.log('Notification saved:', notification._id);

    res.json({
      success: true,
      message: 'Your request has been sent to a doctor. You will be contacted shortly.',
      doctorName: doctor.name,
      estimatedWait: urgency === 'emergency' ? 'Immediate' : urgency === 'high' ? 'Within 2 hours' : 'Within 24 hours'
    });
  } catch (error) {
    console.error('Error connecting with doctor:', error);
    res.status(500).json({ error: 'Failed to connect with doctor: ' + error.message });
  }
};

// Send message to doctor
const sendMessage = async (req, res) => {
  try {
    const { doctorId, content, sender } = req.body;
    const patientId = req.user?.id || '507f1f77bcf86cd799439012'; // Mock ID for demo

    const message = new Message({
      sender: patientId,
      receiver: doctorId,
      content,
      messageType: 'text'
    });

    await message.save();

    // Create notification for doctor
    const patient = await User.findById(patientId);
    const notification = new Notification({
      recipient: doctorId,
      sender: patientId,
      title: 'New Message from Patient',
      message: `${patient.name} sent you a message`,
      type: 'message_received',
      relatedId: message._id,
      relatedModel: 'Message'
    });

    await notification.save();

    res.json({
      success: true,
      message: {
        id: message._id,
        content: message.content,
        timestamp: message.createdAt,
        sender: 'patient'
      }
    });
  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).json({ error: 'Failed to send message' });
  }
};

// Get message thread with doctor
const getMessageThread = async (req, res) => {
  try {
    const { doctorId } = req.params;
    const patientId = req.user?.id || '507f1f77bcf86cd799439012'; // Mock ID for demo

    const messages = await Message.getConversation(patientId, doctorId, 50);

    const formattedMessages = messages.map(msg => ({
      id: msg._id,
      content: msg.content,
      timestamp: msg.createdAt.toISOString(),
      sender: msg.sender._id.toString() === patientId ? 'patient' : 'doctor',
      senderName: msg.sender.name,
      isRead: msg.isRead
    }));

    res.json(formattedMessages);
  } catch (error) {
    console.error('Error fetching message thread:', error);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
};

// Mark messages as read
const markMessagesAsRead = async (req, res) => {
  try {
    const { doctorId } = req.params;
    const patientId = req.user?.id || '507f1f77bcf86cd799439012'; // Mock ID for demo

    await Message.updateMany(
      { sender: doctorId, receiver: patientId, isRead: false },
      { isRead: true, readAt: new Date() }
    );

    res.json({ success: true });
  } catch (error) {
    console.error('Error marking messages as read:', error);
    res.status(500).json({ error: 'Failed to mark messages as read' });
  }
};

// Create appointment with payment
const createAppointment = async (req, res) => {
  try {
    const patientId = req.user?.id || '507f1f77bcf86cd799439012'; // Mock ID for demo
    const {
      doctorId,
      date,
      time,
      reason,
      paymentMethod,
      paymentAmount,
      paymentDetails
    } = req.body;

    // Validate required fields
    if (!doctorId || !date || !time || !reason || !paymentMethod || !paymentAmount) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Find the doctor
    const doctor = await User.findById(doctorId);
    if (!doctor || doctor.role !== 'doctor') {
      return res.status(404).json({ error: 'Doctor not found' });
    }

    // Combine date and time
    const appointmentDateTime = new Date(`${date}T${time}`);

    // Simulate payment processing (in real app, integrate with payment gateway)
    let paymentStatus = 'pending';
    let transactionId = null;

    if (paymentMethod !== 'cash') {
      // Simulate payment success for demo
      paymentStatus = 'completed';
      transactionId = `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    // Create appointment
    const appointment = new Appointment({
      patient: patientId,
      doctor: doctorId,
      date: appointmentDateTime,
      reason,
      payment: {
        method: paymentMethod,
        status: paymentStatus,
        amount: paymentAmount,
        transactionId,
        paymentDetails: paymentDetails || {}
      }
    });

    await appointment.save();

    // Create notification for the doctor
    const patient = await User.findById(patientId);
    const notification = new Notification({
      recipient: doctorId,
      sender: patientId,
      title: 'New Appointment Booked',
      message: `Patient ${patient ? patient.name : 'Unknown'} has booked an appointment for ${appointmentDateTime.toLocaleDateString()}`,
      type: 'appointment_booked',
      relatedId: appointment._id,
      relatedModel: 'Appointment'
    });

    await notification.save();

    // Send booking confirmation to patient
    const appointmentDetails = {
      doctorName: doctor.name,
      date: appointmentDateTime.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }),
      time: appointmentDateTime.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      }),
      department: doctor.specialization || 'General Medicine',
      totalAmount: paymentAmount,
      paymentMethod: paymentMethod,
      appointmentId: appointment._id
    };

    // Send confirmation via email and SMS
    const confirmationResult = await sendBookingConfirmation(
      patient.email,
      patient.phone,
      patient.name,
      appointmentDetails
    );

    res.json({
      success: true,
      appointment: {
        id: appointment._id,
        date: appointment.date,
        doctor: doctor.name,
        payment: {
          status: paymentStatus,
          transactionId
        }
      },
      message: 'Appointment booked successfully!',
      notifications: {
        emailSent: confirmationResult.emailSent,
        smsSent: confirmationResult.smsSent
      }
    });
  } catch (error) {
    console.error('Error creating appointment:', error);
    res.status(500).json({ error: 'Failed to create appointment: ' + error.message });
  }
};

// Helper function to format time ago
const getTimeAgo = (date) => {
  const now = new Date();
  const diffInMs = now - new Date(date);
  const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
  const diffInHours = Math.floor(diffInMinutes / 60);
  const diffInDays = Math.floor(diffInHours / 24);

  if (diffInMinutes < 1) return 'Just now';
  if (diffInMinutes < 60) return `${diffInMinutes} minutes ago`;
  if (diffInHours < 24) return `${diffInHours} hours ago`;
  if (diffInDays < 7) return `${diffInDays} days ago`;

  return new Date(date).toLocaleDateString();
};

module.exports = {
  getPatientProfile,
  getUpcomingAppointments,
  getRecentMessages,
  getNotifications,
  getUnreadNotificationsCount,
  connectWithDoctor,
  sendMessage,
  getMessageThread,
  markMessagesAsRead,
  createAppointment
};
