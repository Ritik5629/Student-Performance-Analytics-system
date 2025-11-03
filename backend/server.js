const express = require('express');
const cors = require('cors');
require('dotenv').config();
const authController = require('./controllers/authController');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
const authRoutes = require('./routes/AuthRoutes');
const studentRoutes = require('./routes/StudentRoutes');
const marksRoutes = require('./routes/marksRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');
const permissionRoutes = require('./routes/permissionRoutes');

// Try to load teacher routes, but handle the case where the file doesn't exist
let teacherRoutes;
try {
    teacherRoutes = require('./routes/teacher');
    console.log('✅ Teacher routes loaded');
} catch (error) {
    console.log('⚠️ Teacher routes not found:', error.message);
    // Create a placeholder router for teachers
    teacherRoutes = express.Router();
    teacherRoutes.get('/', (req, res) => {
        res.status(501).json({ success: false, message: 'Teacher routes not implemented' });
    });
}

// Log successful route loading
console.log('✅ Auth routes loaded');
console.log('✅ Student routes loaded');
console.log('✅ Marks routes loaded');
console.log('✅ Attendance routes loaded');
console.log('✅ Permission routes loaded');

// Create default users and teachers when server starts
try {
    // Check if createDefaultUsers function exists before calling it
    if (typeof authController.createDefaultUsers === 'function') {
        authController.createDefaultUsers();
        console.log('✅ Default users check completed');
    } else {
        console.log('⚠️ createDefaultUsers function not found in authController');
    }
    
    // Create default teachers
    if (typeof authController.createDefaultTeachers === 'function') {
        authController.createDefaultTeachers();
        console.log('✅ Default teachers check completed');
    } else {
        console.log('⚠️ createDefaultTeachers function not found in authController');
    }
} catch (error) {
    console.error('Error creating default users/teachers:', error);
}

// Use routes
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/marks', marksRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/permissions', permissionRoutes);
app.use('/api/teachers', teacherRoutes);

// Health check route
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'Server is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ 
        success: false, 
        message: 'Something went wrong!',
        error: err.message 
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ 
        success: false, 
        message: 'Route not found' 
    });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`\n✅ Server running on http://localhost:${PORT}`);
    console.log(`📡 API available at http://localhost:${PORT}/api\n`);
});