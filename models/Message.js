const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  receiver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: {
    type: String,
    required: true,
    trim: true
  },
  messageType: {
    type: String,
    enum: ['text', 'appointment_request', 'prescription', 'test_results'],
    default: 'text'
  },
  isRead: {
    type: Boolean,
    default: false
  },
  readAt: {
    type: Date
  },
  appointmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Appointment'
  },
  attachments: [{
    filename: String,
    url: String,
    fileType: String
  }]
}, {
  timestamps: true
});

// Index for efficient querying
messageSchema.index({ sender: 1, receiver: 1, createdAt: -1 });
messageSchema.index({ receiver: 1, isRead: 1 });

// Virtual for conversation ID (sorted combination of sender and receiver IDs)
messageSchema.virtual('conversationId').get(function() {
  const ids = [this.sender.toString(), this.receiver.toString()].sort();
  return ids.join('_');
});

// Method to mark message as read
messageSchema.methods.markAsRead = function() {
  this.isRead = true;
  this.readAt = new Date();
  return this.save();
};

// Static method to get conversation between two users
messageSchema.statics.getConversation = function(userId1, userId2, limit = 50) {
  return this.find({
    $or: [
      { sender: userId1, receiver: userId2 },
      { sender: userId2, receiver: userId1 }
    ]
  })
  .populate('sender', 'name role')
  .populate('receiver', 'name role')
  .sort({ createdAt: 1 })
  .limit(limit);
};

// Static method to get unread count for a user
messageSchema.statics.getUnreadCount = function(userId) {
  return this.countDocuments({
    receiver: userId,
    isRead: false
  });
};

// Static method to get recent conversations for a user
messageSchema.statics.getRecentConversations = function(userId, limit = 10) {
  const userObjectId = new mongoose.Types.ObjectId(userId);
  return this.aggregate([
    {
      $match: {
        $or: [{ sender: userObjectId }, { receiver: userObjectId }]
      }
    },
    {
      $sort: { createdAt: -1 }
    },
    {
      $group: {
        _id: {
          $cond: {
            if: { $eq: ['$sender', userObjectId] },
            then: '$receiver',
            else: '$sender'
          }
        },
        lastMessage: { $first: '$content' },
        lastMessageTime: { $first: '$createdAt' },
        unreadCount: {
          $sum: {
            $cond: [
              { $and: [
                { $eq: ['$receiver', userObjectId] },
                { $eq: ['$isRead', false] }
              ]},
              1,
              0
            ]
          }
        }
      }
    },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'user'
      }
    },
    {
      $unwind: '$user'
    },
    {
      $project: {
        _id: 0,
        userId: '$_id',
        userName: '$user.name',
        userRole: '$user.role',
        lastMessage: 1,
        lastMessageTime: 1,
        unreadCount: 1
      }
    },
    {
      $sort: { lastMessageTime: -1 }
    },
    {
      $limit: limit
    }
  ]);
};

module.exports = mongoose.model('Message', messageSchema);
