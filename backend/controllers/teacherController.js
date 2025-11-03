const db = require('../config/database');
const bcrypt = require('bcryptjs');

// Get all teachers - FIXED to include count
exports.getAllTeachers = async (req, res) => {
    try {
        const [teachers] = await db.query(
            `SELECT t.teacher_id, t.name, t.subject, t.email, t.phone, u.username,
                    tp.can_add_marks, tp.can_edit_marks, tp.can_delete_marks, tp.can_view_all_students
             FROM teachers t
             JOIN users u ON t.user_id = u.user_id
             LEFT JOIN teacher_permissions tp ON t.teacher_id = tp.teacher_id
             ORDER BY t.name`
        );

        // FIXED: Ensure proper response format
        res.json({ 
            success: true,
            count: teachers.length, // Include count for consistency
            teachers: teachers 
        });

    } catch (error) {
        console.error('Error fetching teachers:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error fetching teachers',
            error: error.message 
        });
    }
};

// Get teacher by ID
exports.getTeacherById = async (req, res) => {
    try {
        const { id } = req.params;

        const [teachers] = await db.query(
            `SELECT t.*, u.username,
                    tp.can_add_marks, tp.can_edit_marks, tp.can_delete_marks, tp.can_view_all_students
             FROM teachers t
             JOIN users u ON t.user_id = u.user_id
             LEFT JOIN teacher_permissions tp ON t.teacher_id = tp.teacher_id
             WHERE t.teacher_id = ?`,
            [id]
        );

        if (teachers.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Teacher not found' 
            });
        }

        res.json({ 
            success: true, 
            teacher: teachers[0] 
        });

    } catch (error) {
        console.error('Error fetching teacher:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error fetching teacher',
            error: error.message 
        });
    }
};

// Add new teacher (Admin only)
exports.addTeacher = async (req, res) => {
    try {
        const { username, password, name, subject, email, phone } = req.body;

        // Validate required fields
        if (!username || !password || !name || !subject || !email) {
            return res.status(400).json({
                success: false,
                message: 'All required fields must be provided'
            });
        }

        // Convert username to lowercase
        const lowerCaseUsername = username.toLowerCase();

        // Check if username exists
        const [existingUser] = await db.query(
            'SELECT user_id FROM users WHERE LOWER(username) = ?',
            [lowerCaseUsername]
        );

        if (existingUser.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Username already exists'
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insert into users table
        const [userResult] = await db.query(
            `INSERT INTO users (username, password, role) VALUES (?, ?, 'teacher')`,
            [lowerCaseUsername, hashedPassword]
        );

        const userId = userResult.insertId;

        // Insert into teachers table
        const [teacherResult] = await db.query(
            `INSERT INTO teachers (user_id, name, subject, email, phone)
             VALUES (?, ?, ?, ?, ?)`,
            [userId, name, subject, email, phone]
        );

        const teacherId = teacherResult.insertId;

        // Create default permissions
        await db.query(
            `INSERT INTO teacher_permissions 
             (teacher_id, can_add_marks, can_edit_marks, can_delete_marks, can_view_all_students)
             VALUES (?, 1, 1, 0, 1)`,
            [teacherId]
        );

        // Fetch the newly created teacher with all details
        const [newTeacher] = await db.query(
            `SELECT t.teacher_id, t.name, t.subject, t.email, t.phone, u.username,
                    tp.can_add_marks, tp.can_edit_marks, tp.can_delete_marks, tp.can_view_all_students
             FROM teachers t
             JOIN users u ON t.user_id = u.user_id
             LEFT JOIN teacher_permissions tp ON t.teacher_id = tp.teacher_id
             WHERE t.teacher_id = ?`,
            [teacherId]
        );

        res.status(201).json({ 
            success: true, 
            message: 'Teacher added successfully',
            teacher: newTeacher[0],
            teacher_id: teacherId,
            user_id: userId
        });

    } catch (error) {
        console.error('Add teacher error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error adding teacher',
            error: error.message 
        });
    }
};

// Update teacher (Admin only)
exports.updateTeacher = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, subject, email, phone } = req.body;

        // Validate required fields
        if (!name || !subject || !email) {
            return res.status(400).json({
                success: false,
                message: 'Required fields cannot be empty'
            });
        }

        await db.query(
            `UPDATE teachers 
             SET name = ?, subject = ?, email = ?, phone = ?
             WHERE teacher_id = ?`,
            [name, subject, email, phone, id]
        );

        res.json({ 
            success: true, 
            message: 'Teacher updated successfully' 
        });

    } catch (error) {
        console.error('Update teacher error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error updating teacher',
            error: error.message 
        });
    }
};

// Delete teacher (Admin only)
exports.deleteTeacher = async (req, res) => {
    try {
        const { id } = req.params;

        // Get user_id before deleting teacher
        const [teacher] = await db.query(
            'SELECT user_id FROM teachers WHERE teacher_id = ?',
            [id]
        );

        if (teacher.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Teacher not found'
            });
        }

        const userId = teacher[0].user_id;

        // Delete permissions first
        await db.query(`DELETE FROM teacher_permissions WHERE teacher_id = ?`, [id]);

        // Delete from teachers table
        await db.query(`DELETE FROM teachers WHERE teacher_id = ?`, [id]);

        // Delete from users table
        await db.query(`DELETE FROM users WHERE user_id = ?`, [userId]);

        res.json({ 
            success: true, 
            message: 'Teacher deleted successfully' 
        });

    } catch (error) {
        console.error('Delete teacher error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error deleting teacher',
            error: error.message 
        });
    }
};