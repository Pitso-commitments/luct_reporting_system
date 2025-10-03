const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/reports', require('./routes/reportRoutes'));
app.use('/api/courses', require('./routes/courseRoutes'));
app.use('/api/ratings', require('./routes/ratingRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));
// Remove this line: app.use('/api/users', require('./routes/userRoutes'));

// Health check route
app.get('/api/health', (req, res) => {
    res.json({ 
        message: 'LUCT Reporting System API is running!',
        timestamp: new Date().toISOString(),
        status: 'OK'
    });
});

// Root route
app.get('/', (req, res) => {
    res.json({ 
        message: 'Welcome to LUCT Reporting System API',
        version: '1.0.0',
        endpoints: {
            auth: '/api/auth',
            reports: '/api/reports',
            courses: '/api/courses', 
            ratings: '/api/ratings',
            dashboard: '/api/dashboard'
        }
    });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📊 API Health: http://localhost:${PORT}/api/health`);
    console.log(`🔗 Frontend: http://localhost:3000`);
});