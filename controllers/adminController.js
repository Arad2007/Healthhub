const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Admin authentication middleware
const authenticateAdmin = (req, res, next) => {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
        return res.status(401).json({ message: 'Access denied. No token provided.' });
    }

    try {
        const decoded = jwt.verify(token, 'your_jwt_secret');
        if (decoded.role !== 'admin') {
            return res.status(403).json({ message: 'Access denied. Admin privileges required.' });
        }
        req.user = decoded;
        next();
    } catch (error) {
        res.status(400).json({ message: 'Invalid token.' });
    }
};

// Get dashboard statistics
const getDashboardStats = async (req, res) => {
    try {
        const totalPatients = await User.countDocuments({ role: 'patient' });
        const totalDoctors = await User.countDocuments({ role: 'doctor' });
        const totalAdmins = await User.countDocuments({ role: 'admin' });
        
        // Mock data for appointments and revenue (would come from actual appointment model)
        const totalAppointments = 320;
        const totalRevenue = 1250000; // ₹12.5L

        res.json({
            stats: {
                totalPatients,
                totalDoctors,
                totalAdmins,
                totalAppointments,
                totalRevenue
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Get all users with pagination
const getAllUsers = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const users = await User.find()
            .select('-password')
            .skip(skip)
            .limit(limit)
            .sort({ createdAt: -1 });

        const totalUsers = await User.countDocuments();

        res.json({
            users,
            currentPage: page,
            totalPages: Math.ceil(totalUsers / limit),
            totalUsers
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Get user by ID
const getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Update user
const updateUser = async (req, res) => {
    try {
        const { name, email, role, phone, address } = req.body;
        const user = await User.findByIdAndUpdate(
            req.params.id,
            { name, email, role, phone, address },
            { new: true, runValidators: true }
        ).select('-password');

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json({ message: 'User updated successfully', user });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Delete user
const deleteUser = async (req, res) => {
    try {
        const user = await User.findByIdAndDelete(req.params.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json({ message: 'User deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Get recent appointments (mock data - would come from appointment model)
const getRecentAppointments = async (req, res) => {
    try {
        // Mock appointment data - in real application, this would come from Appointment model
        const appointments = [
            {
                id: 1,
                patientName: 'Neha Sharma',
                doctor: 'Dr. Singh',
                date: '28 Aug 2025',
                status: 'Pending'
            },
            {
                id: 2,
                patientName: 'Rahul Verma',
                doctor: 'Dr. Mehta',
                date: '29 Aug 2025',
                status: 'Confirmed'
            },
            {
                id: 3,
                patientName: 'Aditi Gupta',
                doctor: 'Dr. Patel',
                date: '30 Aug 2025',
                status: 'Pending'
            }
        ];

        res.json({ appointments });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = {
    authenticateAdmin,
    getDashboardStats,
    getAllUsers,
    getUserById,
    updateUser,
    deleteUser,
    getRecentAppointments
};
