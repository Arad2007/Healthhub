const User = require('../models/User');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const Message = require('../models/Message');
const Notification = require('../models/Notification');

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

// Get doctor's profile
const getDoctorProfile = async (req, res) => {
  try {
    // In a real app, get doctor ID from JWT token
    const doctorId = req.user?.id || '507f1f77bcf86cd799439011'; // Mock ID for demo

    const doctor = await User.findById(doctorId).select('-password');
    if (!doctor || doctor.role !== 'doctor') {
      return res.status(404).json({ error: 'Doctor not found' });
    }

    res.json({
      id: doctor._id,
      name: doctor.name,
      email: doctor.email,
      phone: doctor.phone,
      specialization: 'General Medicine', // You can add this to User model
      avatar: doctor.avatar || null
    });
  } catch (error) {
    console.error('Error fetching doctor profile:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get doctor's appointments for today
const getTodayAppointments = async (req, res) => {
  try {
    const doctorId = req.user?.id || '507f1f77bcf86cd799439011'; // Mock ID for demo
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const appointments = await Appointment.find({
      doctor: doctorId,
      date: {
        $gte: today,
        $lt: tomorrow
      }
    }).populate('patient', 'name email phone').sort({ date: 1 });

    const formattedAppointments = appointments.map(apt => ({
      id: apt._id,
      patientName: apt.patient?.name || 'Unknown Patient',
      patientId: apt.patient?._id,
      time: apt.date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      }),
      reason: apt.reason,
      status: apt.status
    }));

    res.json(formattedAppointments);
  } catch (error) {
    console.error('Error fetching today\'s appointments:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get doctor's upcoming appointments
const getUpcomingAppointments = async (req, res) => {
  try {
    const doctorId = req.user?.id || '507f1f77bcf86cd799439011'; // Mock ID for demo
    const today = new Date();
    today.setHours(23, 59, 59, 999);

    const appointments = await Appointment.find({
      doctor: doctorId,
      date: { $gt: today },
      status: 'scheduled'
    }).populate('patient', 'name email phone').sort({ date: 1 }).limit(10);

    const formattedAppointments = appointments.map(apt => ({
      id: apt._id,
      patientName: apt.patient?.name || 'Unknown Patient',
      patientId: apt.patient?._id,
      date: apt.date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      }),
      time: apt.date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      }),
      reason: apt.reason
    }));

    res.json(formattedAppointments);
  } catch (error) {
    console.error('Error fetching upcoming appointments:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get doctor's statistics
const getDoctorStats = async (req, res) => {
  try {
    const doctorId = req.user?.id || '507f1f77bcf86cd799439011'; // Mock ID for demo

    // Today's appointments count
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayCount = await Appointment.countDocuments({
      doctor: doctorId,
      date: { $gte: today, $lt: tomorrow }
    });

    // This week's appointments count
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay());
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 7);

    const weekCount = await Appointment.countDocuments({
      doctor: doctorId,
      date: { $gte: weekStart, $lt: weekEnd }
    });

    // Pending messages (mock data for now)
    const messageCount = Math.floor(Math.random() * 5);

    res.json({
      todayCount,
      weekCount,
      messageCount
    });
  } catch (error) {
    console.error('Error fetching doctor stats:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get recent messages
const getRecentMessages = async (req, res) => {
  try {
    const doctorId = req.user?.id || '507f1f77bcf86cd799439011'; // Mock ID for demo

    // Get recent conversations for the doctor
    const conversations = await Message.getRecentConversations(doctorId, 10);

    // Format the response
    const formattedMessages = conversations.map(conv => ({
      patientId: conv.userId,
      patientName: conv.userName,
      lastMessage: conv.lastMessage,
      timeAgo: getTimeAgo(conv.lastMessageTime),
      unreadCount: conv.unreadCount
    }));

    res.json(formattedMessages);
  } catch (error) {
    console.error('Error fetching recent messages:', error);
    // Fallback to mock data if there's an error
    const mockMessages = [
      {
        patientId: '507f1f77bcf86cd799439012',
        patientName: 'John Smith',
        lastMessage: 'Thank you for the prescription, doctor.',
        timeAgo: '2 hours ago',
        unreadCount: 0
      },
      {
        patientId: '507f1f77bcf86cd799439013',
        patientName: 'Sarah Johnson',
        lastMessage: 'When should I come for the follow-up?',
        timeAgo: '4 hours ago',
        unreadCount: 2
      },
      {
        patientId: '507f1f77bcf86cd799439014',
        patientName: 'Mike Davis',
        lastMessage: 'My test results are ready.',
        timeAgo: '1 day ago',
        unreadCount: 1
      }
    ];
    res.json(mockMessages);
  }
};

// Get emergency alerts
const getEmergencyAlerts = async (req, res) => {
  try {
    // Mock emergency data - in real app, you'd query for urgent cases
    const mockEmergencies = [
      {
        id: 'emergency_001',
        patientName: 'Emergency Patient',
        condition: 'Severe chest pain and shortness of breath',
        time: '10 minutes ago'
      }
    ];

    res.json(mockEmergencies);
  } catch (error) {
    console.error('Error fetching emergency alerts:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get notifications
const getNotifications = async (req, res) => {
  try {
    const doctorId = req.user?.id || '507f1f77bcf86cd799439011'; // Mock ID for demo

    const notifications = await Notification.find({ recipient: doctorId })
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
        title: 'New Appointment Booked',
        message: 'Sarah Johnson booked an appointment for tomorrow at 2:00 PM',
        time: '1 hour ago',
        read: false
      },
      {
        id: 'notif_002',
        title: 'Patient Message',
        message: 'John Smith sent you a message regarding his medication',
        time: '3 hours ago',
        read: false
      },
      {
        id: 'notif_003',
        title: 'Appointment Reminder',
        message: 'You have an appointment with Mike Davis in 30 minutes',
        time: '30 minutes ago',
        read: true
      }
    ];
    res.json(mockNotifications);
  }
};

// Get unread notifications count
const getUnreadNotificationsCount = async (req, res) => {
  try {
    // Mock unread count - in real app, you'd query unread notifications
    const unreadCount = 2;
    res.json({ count: unreadCount });
  } catch (error) {
    console.error('Error fetching unread notifications count:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Update appointment status
const updateAppointmentStatus = async (req, res) => {
  try {
    const { appointmentId, status } = req.body;

    const appointment = await Appointment.findByIdAndUpdate(
      appointmentId,
      { status },
      { new: true }
    ).populate('patient', 'name email');

    if (!appointment) {
      return res.status(404).json({ error: 'Appointment not found' });
    }

    res.json({
      success: true,
      appointment: {
        id: appointment._id,
        status: appointment.status,
        patientName: appointment.patient?.name
      }
    });
  } catch (error) {
    console.error('Error updating appointment status:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Send message to patient
const sendMessage = async (req, res) => {
  try {
    const { patientId, content, messageType = 'text' } = req.body;
    const doctorId = req.user?.id || '507f1f77bcf86cd799439011'; // Mock ID for demo

    const message = new Message({
      sender: doctorId,
      receiver: patientId,
      content,
      messageType
    });

    await message.save();

    // Create notification for patient
    const doctor = await User.findById(doctorId);
    const notification = new Notification({
      recipient: patientId,
      sender: doctorId,
      title: 'New Message from Doctor',
      message: `Dr. ${doctor?.name || 'Doctor'} sent you a message`,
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
        sender: 'doctor'
      }
    });
  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).json({ error: 'Failed to send message' });
  }
};

// Get message thread with patient
const getMessageThread = async (req, res) => {
  try {
    const { patientId } = req.params;
    const doctorId = req.user?.id || '507f1f77bcf86cd799439011'; // Mock ID for demo

    const messages = await Message.getConversation(doctorId, patientId, 50);

    const formattedMessages = messages.map(msg => ({
      id: msg._id,
      content: msg.content,
      timestamp: msg.createdAt.toISOString(),
      sender: msg.sender._id.toString() === doctorId ? 'doctor' : 'patient',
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
    const { patientId } = req.params;
    const doctorId = req.user?.id || '507f1f77bcf86cd799439011'; // Mock ID for demo

    await Message.updateMany(
      { sender: patientId, receiver: doctorId, isRead: false },
      { isRead: true, readAt: new Date() }
    );

    res.json({ success: true });
  } catch (error) {
    console.error('Error marking messages as read:', error);
    res.status(500).json({ error: 'Failed to mark messages as read' });
  }
};

module.exports = {
  getDoctorProfile,
  getTodayAppointments,
  getUpcomingAppointments,
  getDoctorStats,
  getRecentMessages,
  getEmergencyAlerts,
  getNotifications,
  getUnreadNotificationsCount,
  updateAppointmentStatus,
  sendMessage,
  getMessageThread,
  markMessagesAsRead
};
