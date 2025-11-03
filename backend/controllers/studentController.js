const db = require('../config/database');
const bcrypt = require('bcryptjs');

// Get all students
exports.getAllStudents = async (req, res) => {
    try {
        const [students] = await db.query(
            `SELECT student_id, roll_number, name, class, section, email, phone
             FROM students
             ORDER BY class, section, roll_number`
        );

        res.json({ 
            success: true, 
            count: students.length,
            students: students 
        });

    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Error fetching students',
            error: error.message 
        });
    }
};

// Get student by ID
exports.getStudentById = async (req, res) => {
    try {
        const { id } = req.params;

        const [students] = await db.query(
            `SELECT s.*, u.username
             FROM students s
             JOIN users u ON s.user_id = u.user_id
             WHERE s.student_id = ?`,
            [id]
        );

        if (students.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Student not found' 
            });
        }

        res.json({ 
            success: true, 
            student: students[0] 
        });

    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Error fetching student',
            error: error.message 
        });
    }
};

// Get students by class
exports.getStudentsByClass = async (req, res) => {
    try {
        const { className } = req.params;

        const [students] = await db.query(
            `SELECT student_id, roll_number, name, class, section, email
             FROM students
             WHERE class = ?
             ORDER BY section, roll_number`,
            [className]
        );

        res.json({ 
            success: true, 
            count: students.length,
            students: students 
        });

    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Error fetching students by class',
            error: error.message 
        });
    }
};

// Add new student (Admin only)
exports.addStudent = async (req, res) => {
    try {
        const { username, password, roll_number, name, className, section, email, phone } = req.body;

        // Validate required fields
        if (!username || !password || !roll_number || !name || !className || !section || !email) {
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

        // Check if roll number exists
        const [existingRoll] = await db.query(
            'SELECT student_id FROM students WHERE roll_number = ?',
            [roll_number]
        );

        if (existingRoll.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Roll number already exists'
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insert into users table first
        const [userResult] = await db.query(
            `INSERT INTO users (username, password, role) VALUES (?, ?, 'student')`,
            [lowerCaseUsername, hashedPassword]
        );

        const userId = userResult.insertId;

        // Insert into students table
        const [studentResult] = await db.query(
            `INSERT INTO students (user_id, roll_number, name, class, section, email, phone)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [userId, roll_number, name, className, section, email, phone]
        );

        res.status(201).json({ 
            success: true, 
            message: 'Student added successfully',
            student_id: studentResult.insertId,
            user_id: userId
        });

    } catch (error) {
        console.error('Add student error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error adding student',
            error: error.message 
        });
    }
};

// Update student (Admin only)
exports.updateStudent = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, className, section, email, phone } = req.body;

        // Validate required fields
        if (!name || !className || !section || !email) {
            return res.status(400).json({
                success: false,
                message: 'Required fields cannot be empty'
            });
        }

        await db.query(
            `UPDATE students 
             SET name = ?, class = ?, section = ?, email = ?, phone = ?
             WHERE student_id = ?`,
            [name, className, section, email, phone, id]
        );

        res.json({ 
            success: true, 
            message: 'Student updated successfully' 
        });

    } catch (error) {
        console.error('Update student error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error updating student',
            error: error.message 
        });
    }
};

// Delete student (Admin only)
exports.deleteStudent = async (req, res) => {
    try {
        const { id } = req.params;

        // Get user_id before deleting student
        const [student] = await db.query(
            'SELECT user_id FROM students WHERE student_id = ?',
            [id]
        );

        if (student.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }

        const userId = student[0].user_id;

        // Delete from students table (this will cascade delete marks and attendance)
        await db.query(`DELETE FROM students WHERE student_id = ?`, [id]);

        // Delete from users table
        await db.query(`DELETE FROM users WHERE user_id = ?`, [userId]);

        res.json({ 
            success: true, 
            message: 'Student deleted successfully' 
        });

    } catch (error) {
        console.error('Delete student error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error deleting student',
            error: error.message 
        });
    }
};