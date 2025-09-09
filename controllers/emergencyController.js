const EmergencyLog = require('../models/EmergencyLog');
const User = require('../models/User');
const Notification = require('../models/Notification');

// Log emergency call
const logEmergencyCall = async (req, res) => {
  try {
    const { urgency = 'emergency', location } = req.body;
    const patientId = req.user?.id || '507f1f77bcf86cd799439012'; // Mock ID for demo

    // Verify patient exists
    const patient = await User.findById(patientId);
    if (!patient || patient.role !== 'patient') {
      return res.status(404).json({ error: 'Patient not found' });
    }

    // Create emergency log
    const emergencyLog = new EmergencyLog({
      patient: patientId,
      urgency,
      location,
      status: 'pending'
    });

    await emergencyLog.save();

    // Notify doctors about emergency
    if (urgency === 'emergency') {
      const doctors = await User.find({ role: 'doctor' });

      for (const doctor of doctors) {
        const notification = new Notification({
          recipient: doctor._id,
          sender: patientId,
          title: 'Emergency Call Logged',
          message: `Patient ${patient.name} has initiated an emergency call. Location: ${location || 'Not provided'}`,
          type: 'emergency',
          priority: 'urgent',
          relatedId: emergencyLog._id,
          relatedModel: 'EmergencyLog'
        });

        await notification.save();
      }
    }

    res.json({
      success: true,
      message: 'Emergency call logged successfully',
      logId: emergencyLog._id,
      timestamp: emergencyLog.timestamp
    });

  } catch (error) {
    console.error('Error logging emergency call:', error);
    res.status(500).json({ error: 'Failed to log emergency call' });
  }
};

// Get emergency call history for patient
const getEmergencyHistory = async (req, res) => {
  try {
    const patientId = req.user?.id || '507f1f77bcf86cd799439012'; // Mock ID for demo

    const emergencyLogs = await EmergencyLog.find({ patient: patientId })
      .sort({ createdAt: -1 })
      .limit(20);

    const formattedLogs = emergencyLogs.map(log => ({
      id: log._id,
      timestamp: log.timestamp,
      urgency: log.urgency,
      location: log.location,
      status: log.status
    }));

    res.json(formattedLogs);

  } catch (error) {
    console.error('Error fetching emergency history:', error);
    res.status(500).json({ error: 'Failed to fetch emergency history' });
  }
};

// Get all emergency calls (for admin/doctor)
const getAllEmergencyCalls = async (req, res) => {
  try {
    const emergencyLogs = await EmergencyLog.find()
      .populate('patient', 'name email phone')
      .sort({ createdAt: -1 })
      .limit(50);

    const formattedLogs = emergencyLogs.map(log => ({
      id: log._id,
      patientName: log.patient?.name || 'Unknown',
      patientEmail: log.patient?.email || 'Unknown',
      patientPhone: log.patient?.phone || 'Unknown',
      timestamp: log.timestamp,
      urgency: log.urgency,
      location: log.location,
      status: log.status
    }));

    res.json(formattedLogs);

  } catch (error) {
    console.error('Error fetching emergency calls:', error);
    res.status(500).json({ error: 'Failed to fetch emergency calls' });
  }
};

// Update emergency call status
const updateEmergencyStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const emergencyLog = await EmergencyLog.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!emergencyLog) {
      return res.status(404).json({ error: 'Emergency log not found' });
    }

    res.json({
      success: true,
      message: 'Emergency status updated successfully',
      emergencyLog
    });

  } catch (error) {
    console.error('Error updating emergency status:', error);
    res.status(500).json({ error: 'Failed to update emergency status' });
  }
};

module.exports = {
  logEmergencyCall,
  getEmergencyHistory,
  getAllEmergencyCalls,
  updateEmergencyStatus
};
