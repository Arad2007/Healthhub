const VideoCall = require('../models/VideoCall');
const User = require('../models/User');
const Notification = require('../models/Notification');

// Generate unique room ID for video call
const generateRoomId = () => {
  return 'room_' + Math.random().toString(36).substr(2, 9) + Date.now();
};

// Initiate a video call
const initiateCall = async (req, res) => {
  try {
    const { receiverId, appointmentId, callType = 'video' } = req.body;
    const callerId = req.user?.id || '507f1f77bcf86cd799439012'; // Mock ID for demo

    // Verify receiver exists
    const receiver = await User.findById(receiverId);
    if (!receiver) {
      return res.status(404).json({ error: 'Receiver not found' });
    }

    // Verify caller exists
    const callerUser = await User.findById(callerId);
    if (!callerUser) {
      return res.status(404).json({ error: 'Caller not found' });
    }

    // Create video call record
    const roomId = generateRoomId();
    const videoCall = new VideoCall({
      caller: callerId,
      receiver: receiverId,
      appointment: appointmentId,
      roomId,
      callType,
      status: 'initiated'
    });

    await videoCall.save();

    // Create notification for receiver
    const caller = await User.findById(callerId);
    const notification = new Notification({
      recipient: receiverId,
      sender: callerId,
      title: 'Incoming Video Call',
      message: `${caller.name} is calling you for a ${callType} consultation`,
      type: 'video_call',
      relatedId: videoCall._id,
      relatedModel: 'VideoCall',
      priority: 'urgent'
    });

    await notification.save();

    res.json({
      success: true,
      roomId,
      callId: videoCall._id,
      message: 'Call initiated successfully'
    });
  } catch (error) {
    console.error('Error initiating call:', error);
    res.status(500).json({ error: 'Failed to initiate call' });
  }
};

// Accept a video call
const acceptCall = async (req, res) => {
  try {
    const { callId } = req.params;
    const userId = req.user?.id || '507f1f77bcf86cd799439012'; // Mock ID for demo

    const videoCall = await VideoCall.findById(callId);
    if (!videoCall) {
      return res.status(404).json({ error: 'Call not found' });
    }

    if (videoCall.receiver.toString() !== userId) {
      return res.status(403).json({ error: 'Not authorized to accept this call' });
    }

    videoCall.status = 'connected';
    videoCall.startTime = new Date();
    await videoCall.save();

    res.json({
      success: true,
      roomId: videoCall.roomId,
      message: 'Call accepted'
    });
  } catch (error) {
    console.error('Error accepting call:', error);
    res.status(500).json({ error: 'Failed to accept call' });
  }
};

// End a video call
const endCall = async (req, res) => {
  try {
    const { callId } = req.params;
    const userId = req.user?.id || '507f1f77bcf86cd799439012'; // Mock ID for demo

    const videoCall = await VideoCall.findById(callId);
    if (!videoCall) {
      return res.status(404).json({ error: 'Call not found' });
    }

    // Check if user is part of the call
    if (videoCall.caller.toString() !== userId && videoCall.receiver.toString() !== userId) {
      return res.status(403).json({ error: 'Not authorized to end this call' });
    }

    videoCall.status = 'ended';
    videoCall.endTime = new Date();
    await videoCall.save();

    res.json({
      success: true,
      message: 'Call ended successfully'
    });
  } catch (error) {
    console.error('Error ending call:', error);
    res.status(500).json({ error: 'Failed to end call' });
  }
};

// Get call details
const getCallDetails = async (req, res) => {
  try {
    const { callId } = req.params;
    const userId = req.user?.id || '507f1f77bcf86cd799439012'; // Mock ID for demo

    const videoCall = await VideoCall.findById(callId)
      .populate('caller', 'name email')
      .populate('receiver', 'name email specialization')
      .populate('appointment');

    if (!videoCall) {
      return res.status(404).json({ error: 'Call not found' });
    }

    // Check if user is part of the call
    if (videoCall.caller.toString() !== userId && videoCall.receiver.toString() !== userId) {
      return res.status(403).json({ error: 'Not authorized to view this call' });
    }

    res.json(videoCall);
  } catch (error) {
    console.error('Error fetching call details:', error);
    res.status(500).json({ error: 'Failed to fetch call details' });
  }
};

// Get user's call history
const getCallHistory = async (req, res) => {
  try {
    const userId = req.user?.id || '507f1f77bcf86cd799439012'; // Mock ID for demo
    const { page = 1, limit = 10 } = req.query;

    const calls = await VideoCall.find({
      $or: [{ caller: userId }, { receiver: userId }]
    })
      .populate('caller', 'name')
      .populate('receiver', 'name specialization')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await VideoCall.countDocuments({
      $or: [{ caller: userId }, { receiver: userId }]
    });

    res.json({
      calls,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Error fetching call history:', error);
    res.status(500).json({ error: 'Failed to fetch call history' });
  }
};

// Get active calls for a user
const getActiveCalls = async (req, res) => {
  try {
    const userId = req.user?.id || '507f1f77bcf86cd799439012'; // Mock ID for demo

    const activeCalls = await VideoCall.find({
      $or: [{ caller: userId }, { receiver: userId }],
      status: { $in: ['initiated', 'ringing', 'connected'] }
    })
      .populate('caller', 'name')
      .populate('receiver', 'name specialization')
      .sort({ createdAt: -1 });

    res.json(activeCalls);
  } catch (error) {
    console.error('Error fetching active calls:', error);
    res.status(500).json({ error: 'Failed to fetch active calls' });
  }
};

module.exports = {
  initiateCall,
  acceptCall,
  endCall,
  getCallDetails,
  getCallHistory,
  getActiveCalls
};
