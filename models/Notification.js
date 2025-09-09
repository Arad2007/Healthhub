const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  message: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['appointment_booked', 'appointment_cancelled', 'appointment_reminder',
           'message_received', 'emergency_alert', 'prescription_ready', 'test_results'],
    default: 'general'
  },
  isRead: {
    type: Boolean,
    default: false
  },
  readAt: {
    type: Date
  },
  relatedId: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: 'relatedModel'
  },
  relatedModel: {
    type: String,
    enum: ['Appointment', 'Message', 'User']
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  actionUrl: {
    type: String
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed
  }
}, {
  timestamps: true
});

// Index for efficient querying
notificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ recipient: 1, type: 1 });

// Method to mark as read
notificationSchema.methods.markAsRead = function() {
  this.isRead = true;
  this.readAt = new Date();
  return this.save();
};

// Static method to create appointment notification
notificationSchema.statics.createAppointmentNotification = async function(appointmentId, type = 'appointment_booked') {
  try {
    const Appointment = mongoose.model('Appointment');
    const appointment = await Appointment.findById(appointmentId)
      .populate('patient', 'name')
      .populate('doctor', 'name');

    if (!appointment) return null;

    const titles = {
      'appointment_booked': 'New Appointment Booked',
      'appointment_cancelled': 'Appointment Cancelled',
      'appointment_reminder': 'Appointment Reminder'
    };

    const messages = {
      'appointment_booked': `${appointment.patient.name} booked an appointment for ${appointment.date.toLocaleDateString()} at ${appointment.date.toLocaleTimeString()}`,
      'appointment_cancelled': `Appointment with ${appointment.patient.name} on ${appointment.date.toLocaleDateString()} has been cancelled`,
      'appointment_reminder': `You have an appointment with ${appointment.patient.name} in 30 minutes`
    };

    const notification = new this({
      recipient: appointment.doctor._id,
      sender: appointment.patient._id,
      title: titles[type] || 'Appointment Update',
      message: messages[type] || 'Appointment update',
      type: type,
      relatedId: appointment._id,
      relatedModel: 'Appointment',
      priority: type === 'appointment_reminder' ? 'high' : 'medium',
      actionUrl: `/doctor/appointments/${appointment._id}`,
      metadata: {
        patientName: appointment.patient.name,
        appointmentDate: appointment.date,
        reason: appointment.reason
      }
    });

    return await notification.save();
  } catch (error) {
    console.error('Error creating appointment notification:', error);
    return null;
  }
};

// Static method to get unread count
notificationSchema.statics.getUnreadCount = function(userId) {
  return this.countDocuments({
    recipient: userId,
    isRead: false
  });
};

// Static method to mark all as read for a user
notificationSchema.statics.markAllAsRead = function(userId) {
  return this.updateMany(
    { recipient: userId, isRead: false },
    { isRead: true, readAt: new Date() }
  );
};

module.exports = mongoose.model('Notification', notificationSchema);
