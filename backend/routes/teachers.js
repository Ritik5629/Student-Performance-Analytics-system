const express = require('express');
const router = express.Router();
const teacherController = require('../controllers/teacherController');
const { verifyToken, isAdmin, isTeacher } = require('../middleware/authMiddleware');

// FIXED: Allow both teachers and admins to view teachers
router.get('/', verifyToken, isTeacher, teacherController.getAllTeachers);

// Get teacher by ID
router.get('/:id', verifyToken, teacherController.getTeacherById);

// Add new teacher (Admin only)
router.post('/', verifyToken, isAdmin, teacherController.addTeacher);

// Update teacher (Admin only)
router.put('/:id', verifyToken, isAdmin, teacherController.updateTeacher);

// Delete teacher (Admin only)
router.delete('/:id', verifyToken, isAdmin, teacherController.deleteTeacher);

module.exports = router;