const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const mongoose = require('mongoose');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static files from the parent directory (where HTML files are)
app.use(express.static(path.join(__dirname, '..')));

// MongoDB Connection (Update with your MongoDB URI)
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ecoscrap';

mongoose.connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
}).then(() => {
    console.log('Connected to MongoDB');
}).catch(err => {
    console.error('MongoDB connection error:', err);
});

// Schemas
const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String, required: true },
    password: { type: String, required: true },
    address: String,
    city: String,
    state: String,
    pincode: String,
    createdAt: { type: Date, default: Date.now }
});

const bookingSchema = new mongoose.Schema({
    bookingId: { type: String, required: true, unique: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    fullName: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true },
    address: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },
    pickupDate: { type: Date, required: true },
    pickupTime: { type: String, required: true },
    appliances: [{
        type: { type: String, required: true },
        brand: String,
        quantity: { type: Number, required: true },
        condition: String
    }],
    notes: String,
    status: { 
        type: String, 
        enum: ['pending', 'scheduled', 'completed', 'cancelled'],
        default: 'pending'
    },
    reward: Number,
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

const rewardSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    bookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' },
    type: { type: String, enum: ['credit', 'debit'], required: true },
    amount: { type: Number, required: true },
    points: { type: Number, default: 0 },
    description: String,
    createdAt: { type: Date, default: Date.now }
});

// Models
const User = mongoose.model('User', userSchema);
const Booking = mongoose.model('Booking', bookingSchema);
const Reward = mongoose.model('Reward', rewardSchema);

// Routes

// User Registration
app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, email, phone, password } = req.body;
        
        // Check if user exists
        const existingUser = await User.findOne({ $or: [{ email }, { phone }] });
        if (existingUser) {
            return res.status(400).json({ error: 'User already exists' });
        }
        
        // Create new user (In production, hash the password!)
        const user = new User({ name, email, phone, password });
        await user.save();
        
        res.status(201).json({ 
            message: 'User registered successfully',
            user: { id: user._id, name: user.name, email: user.email }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// User Login
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        
        const user = await User.findOne({ 
            $or: [{ email }, { phone: email }],
            password 
        });
        
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        
        res.json({ 
            message: 'Login successful',
            user: { id: user._id, name: user.name, email: user.email, phone: user.phone }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create Booking
app.post('/api/bookings', async (req, res) => {
    try {
        const bookingData = {
            ...req.body,
            bookingId: 'BK' + Date.now()
        };
        
        const booking = new Booking(bookingData);
        await booking.save();
        
        res.status(201).json({ 
            message: 'Booking created successfully',
            booking: { id: booking._id, bookingId: booking.bookingId }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get All Bookings (with optional filters)
app.get('/api/bookings', async (req, res) => {
    try {
        const { userId, email, phone, status } = req.query;
        
        let query = {};
        if (userId) query.userId = userId;
        if (email) query.email = email;
        if (phone) query.phone = phone;
        if (status) query.status = status;
        
        const bookings = await Booking.find(query).sort({ createdAt: -1 });
        res.json(bookings);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get Single Booking
app.get('/api/bookings/:id', async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);
        if (!booking) {
            return res.status(404).json({ error: 'Booking not found' });
        }
        res.json(booking);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update Booking Status
app.patch('/api/bookings/:id/status', async (req, res) => {
    try {
        const { status, reward } = req.body;
        
        const booking = await Booking.findByIdAndUpdate(
            req.params.id,
            { status, reward, updatedAt: Date.now() },
            { new: true }
        );
        
        if (!booking) {
            return res.status(404).json({ error: 'Booking not found' });
        }
        
        // If completed and reward given, create reward record
        if (status === 'completed' && reward) {
            const rewardRecord = new Reward({
                userId: booking.userId,
                bookingId: booking._id,
                type: 'credit',
                amount: reward,
                points: reward * 10,
                description: `Reward for booking ${booking.bookingId}`
            });
            await rewardRecord.save();
        }
        
        res.json({ message: 'Booking updated successfully', booking });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Cancel Booking
app.delete('/api/bookings/:id', async (req, res) => {
    try {
        const booking = await Booking.findByIdAndUpdate(
            req.params.id,
            { status: 'cancelled', updatedAt: Date.now() },
            { new: true }
        );
        
        if (!booking) {
            return res.status(404).json({ error: 'Booking not found' });
        }
        
        res.json({ message: 'Booking cancelled successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get User Rewards
app.get('/api/rewards/:userId', async (req, res) => {
    try {
        const rewards = await Reward.find({ userId: req.params.userId })
            .sort({ createdAt: -1 });
        
        const totalCash = rewards
            .filter(r => r.type === 'credit')
            .reduce((sum, r) => sum + r.amount, 0);
        
        const totalPoints = rewards
            .filter(r => r.type === 'credit')
            .reduce((sum, r) => sum + r.points, 0);
        
        res.json({
            rewards,
            summary: {
                totalCash,
                totalPoints,
                transactionCount: rewards.length
            }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get User Profile
app.get('/api/users/:id', async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password');
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        res.json(user);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update User Profile
app.patch('/api/users/:id', async (req, res) => {
    try {
        const { name, phone, address, city, state, pincode } = req.body;
        
        const user = await User.findByIdAndUpdate(
            req.params.id,
            { name, phone, address, city, state, pincode },
            { new: true }
        ).select('-password');
        
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        
        res.json({ message: 'Profile updated successfully', user });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get Dashboard Statistics
app.get('/api/stats/dashboard', async (req, res) => {
    try {
        const totalBookings = await Booking.countDocuments();
        const totalUsers = await User.countDocuments();
        const completedBookings = await Booking.countDocuments({ status: 'completed' });
        
        const totalRewards = await Reward.aggregate([
            { $match: { type: 'credit' } },
            { $group: { _id: null, total: { $sum: '$amount' } } }
        ]);
        
        const bookingsByStatus = await Booking.aggregate([
            { $group: { _id: '$status', count: { $sum: 1 } } }
        ]);
        
        res.json({
            totalBookings,
            totalUsers,
            completedBookings,
            totalRewards: totalRewards[0]?.total || 0,
            bookingsByStatus
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'EcoScrap API is running' });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`API available at http://localhost:${PORT}/api`);
});

module.exports = app;
