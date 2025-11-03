const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');

// Login route (public)
router.post('/login', authController.login);

// Create first admin (public route)
router.post('/create-first-admin', authController.createFirstAdmin);

// Signup routes (public - except admin)
router.post('/signup/student', authController.signupStudent);
router.post('/signup/teacher', authController.signupTeacher);

// Admin signup (protected - only existing admin can create new admin)
router.post('/signup/admin', verifyToken, isAdmin, authController.signupAdmin);

// Get profile (protected)
router.get('/profile', verifyToken, authController.getProfile);

module.exports = router;