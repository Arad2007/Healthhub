const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: "http://localhost:3000",
        methods: ["GET", "POST"]
    }
});

app.use(cors());
app.use(express.json());

// Store active rooms and their participants
const activeRooms = new Map();

io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    // Join a room for video calling
    socket.on('join-room', (roomId) => {
        console.log(`User ${socket.id} joining room ${roomId}`);

        // Leave previous room if any
        const previousRoom = Array.from(activeRooms.entries())
            .find(([_, participants]) => participants.has(socket.id))?.[0];

        if (previousRoom && previousRoom !== roomId) {
            activeRooms.get(previousRoom).delete(socket.id);
            socket.leave(previousRoom);
        }

        // Join new room
        socket.join(roomId);

        // Add to active rooms
        if (!activeRooms.has(roomId)) {
            activeRooms.set(roomId, new Set());
        }
        activeRooms.get(roomId).add(socket.id);

        // Notify others in the room
        socket.to(roomId).emit('user-joined', socket.id);
    });

    // Handle WebRTC signaling
    socket.on('signal', (data) => {
        const { roomId, signal } = data;
        console.log(`Signal from ${socket.id} in room ${roomId}`);

        // Send signal to other participants in the room
        socket.to(roomId).emit('signal', {
            signal,
            from: socket.id
        });
    });

    // Handle call initiation
    socket.on('call-offer', (data) => {
        const { roomId, offer, callerName, callType } = data;
        console.log(`Call offer from ${socket.id} in room ${roomId}`);

        socket.to(roomId).emit('call-offer', {
            roomId,
            offer,
            callerName,
            callType,
            callerId: socket.id
        });
    });

    // Handle call acceptance
    socket.on('call-accepted', (data) => {
        const { roomId } = data;
        console.log(`Call accepted in room ${roomId}`);

        socket.to(roomId).emit('call-accepted', {
            roomId,
            accepterId: socket.id
        });
    });

    // Handle call rejection
    socket.on('call-rejected', (data) => {
        const { roomId } = data;
        console.log(`Call rejected in room ${roomId}`);

        socket.to(roomId).emit('call-rejected', {
            roomId,
            rejecterId: socket.id
        });
    });

    // Handle call ending
    socket.on('call-ended', (data) => {
        const { roomId } = data;
        console.log(`Call ended in room ${roomId}`);

        socket.to(roomId).emit('call-ended', {
            roomId,
            enderId: socket.id
        });
    });

    // Handle chat messages during call
    socket.on('chat-message', (data) => {
        const { roomId, message, sender } = data;
        console.log(`Chat message in room ${roomId} from ${sender}`);

        socket.to(roomId).emit('chat-message', {
            message,
            sender,
            timestamp: new Date().toISOString()
        });
    });

    // Handle ICE candidates
    socket.on('ice-candidate', (data) => {
        const { roomId, candidate } = data;
        console.log(`ICE candidate from ${socket.id} in room ${roomId}`);

        socket.to(roomId).emit('ice-candidate', {
            candidate,
            from: socket.id
        });
    });

    // Handle disconnection
    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);

        // Remove from all rooms
        activeRooms.forEach((participants, roomId) => {
            if (participants.has(socket.id)) {
                participants.delete(socket.id);

                // Notify others in the room
                socket.to(roomId).emit('user-disconnected', socket.id);

                // Clean up empty rooms
                if (participants.size === 0) {
                    activeRooms.delete(roomId);
                }
            }
        });
    });
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        activeRooms: activeRooms.size,
        timestamp: new Date().toISOString()
    });
});

// Get room info
app.get('/room/:roomId', (req, res) => {
    const { roomId } = req.params;
    const participants = activeRooms.get(roomId);

    if (participants) {
        res.json({
            roomId,
            participants: Array.from(participants),
            count: participants.size
        });
    } else {
        res.status(404).json({ error: 'Room not found' });
    }
});

const SIGNALING_PORT = process.env.SIGNALING_PORT || 3001;

server.listen(SIGNALING_PORT, () => {
    console.log(`🎥 Signaling server running on port ${SIGNALING_PORT}`);
    console.log(`📊 Health check: http://localhost:${SIGNALING_PORT}/health`);
});

module.exports = { app, server, io };
