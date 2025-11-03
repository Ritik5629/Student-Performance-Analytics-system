const db = require('../config/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Helper function to create default users if they don't exist
const createDefaultUsers = async () => {
    try {
        // Check if admin exists
        const [adminCheck] = await db.query('SELECT * FROM users WHERE username = ?', ['admin']);
        if (adminCheck.length === 0) {
            // Hash the default admin password
            const hashedPassword = await bcrypt.hash('admin123', 10);
            
            // Create admin user with HASHED password
            const [adminResult] = await db.query(
                `INSERT INTO users (username, password, role) VALUES (?, ?, 'admin')`,
                ['admin', hashedPassword]
            );
            console.log('✅ Default admin user created');
        } else {
            // Check if admin password is hashed (if it's not, update it)
            const admin = adminCheck[0];
            if (admin.password.length < 50) { // bcrypt hashes are typically longer than 50 chars
                const hashedPassword = await bcrypt.hash('admin123', 10);
                await db.query(
                    'UPDATE users SET password = ? WHERE username = ?',
                    [hashedPassword, 'admin']
                );
                console.log('✅ Admin password updated to hashed format');
            }
        }

        // Check if teacher exists
        const [teacherCheck] = await db.query('SELECT * FROM users WHERE username = ?', ['teacher1']);
        if (teacherCheck.length === 0) {
            // Hash the default teacher password
            const hashedPassword = await bcrypt.hash('teacher123', 10);
            
            // Create teacher user with HASHED password
            const [teacherUserResult] = await db.query(
                `INSERT INTO users (username, password, role) VALUES (?, ?, 'teacher')`,
                ['teacher1', hashedPassword]
            );
            
            // Create teacher profile
            const [teacherProfileResult] = await db.query(
                `INSERT INTO teachers (user_id, name, subject, email) VALUES (?, ?, ?, ?)`,
                [teacherUserResult.insertId, 'Demo Teacher', 'Mathematics', 'teacher@example.com']
            );
            
            // Create teacher permissions
            await db.query(
                `INSERT INTO teacher_permissions (teacher_id, can_add_marks, can_edit_marks, can_delete_marks, can_view_all_students) 
                 VALUES (?, 1, 1, 0, 1)`,
                [teacherProfileResult.insertId]
            );
            console.log('✅ Default teacher user created');
        } else {
            // Check if teacher password is hashed
            const teacher = teacherCheck[0];
            if (teacher.password.length < 50) {
                const hashedPassword = await bcrypt.hash('teacher123', 10);
                await db.query(
                    'UPDATE users SET password = ? WHERE username = ?',
                    [hashedPassword, 'teacher1']
                );
                console.log('✅ Teacher password updated to hashed format');
            }
        }

        // Check if student exists
        const [studentCheck] = await db.query('SELECT * FROM users WHERE username = ?', ['student1']);
        if (studentCheck.length === 0) {
            // Hash the default student password
            const hashedPassword = await bcrypt.hash('student123', 10);
            
            // Create student user with HASHED password
            const [studentUserResult] = await db.query(
                `INSERT INTO users (username, password, role) VALUES (?, ?, 'student')`,
                ['student1', hashedPassword]
            );
            
            // Create student profile
            await db.query(
                `INSERT INTO students (user_id, roll_number, name, class, section, email) 
                 VALUES (?, ?, ?, ?, ?, ?)`,
                [studentUserResult.insertId, '1001', 'Demo Student', '10', 'A', 'student@example.com']
            );
            console.log('✅ Default student user created');
        } else {
            // Check if student password is hashed
            const student = studentCheck[0];
            if (student.password.length < 50) {
                const hashedPassword = await bcrypt.hash('student123', 10);
                await db.query(
                    'UPDATE users SET password = ? WHERE username = ?',
                    [hashedPassword, 'student1']
                );
                console.log('✅ Student password updated to hashed format');
            }
        }
    } catch (error) {
        console.error('Error creating default users:', error);
    }
};

// Initialize default users
createDefaultUsers();

// Login function with fallback for plain text passwords
exports.login = async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ 
                success: false, 
                message: 'Username and password are required' 
            });
        }

        // Use LOWER() for case-insensitive username comparison
        const [users] = await db.query(
            `SELECT u.user_id, u.username, u.role, u.password,
                    t.teacher_id, t.name as teacher_name, t.subject as teacher_subject,
                    s.student_id, s.name as student_name, s.roll_number, s.class, s.section,
                    tp.can_add_marks, tp.can_edit_marks, tp.can_delete_marks, tp.can_view_all_students
             FROM users u
             LEFT JOIN teachers t ON u.user_id = t.user_id
             LEFT JOIN students s ON u.user_id = s.user_id
             LEFT JOIN teacher_permissions tp ON t.teacher_id = tp.teacher_id
             WHERE LOWER(u.username) = LOWER(?)`,
            [username]
        );

        if (users.length === 0) {
            return res.status(401).json({ 
                success: false, 
                message: 'Invalid username or password' 
            });
        }

        const user = users[0];
        let isPasswordValid = false;

        // Check if password is hashed (bcrypt hashes are typically longer than 50 chars)
        if (user.password.length >= 50) {
            // Compare using bcrypt for hashed passwords
            isPasswordValid = await bcrypt.compare(password, user.password);
        } else {
            // Direct comparison for plain text passwords (temporary fallback)
            isPasswordValid = (password === user.password);
            
            // If plain text password matches, update it to a hashed one
            if (isPasswordValid) {
                const hashedPassword = await bcrypt.hash(password, 10);
                await db.query(
                    'UPDATE users SET password = ? WHERE user_id = ?',
                    [hashedPassword, user.user_id]
                );
                console.log(`✅ Password updated for user: ${username}`);
            }
        }
        
        if (!isPasswordValid) {
            return res.status(401).json({ 
                success: false, 
                message: 'Invalid username or password' 
            });
        }

        const token = jwt.sign(
            { 
                user_id: user.user_id, 
                username: user.username, 
                role: user.role 
            },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        let responseData = {
            success: true,
            message: 'Login successful',
            token: token,
            user: {
                user_id: user.user_id,
                username: user.username,
                role: user.role
            }
        };

        if (user.role === 'teacher') {
            responseData.user.teacher_id = user.teacher_id;
            responseData.user.name = user.teacher_name;
            responseData.user.subject = user.teacher_subject;
            responseData.user.permissions = {
                can_add_marks: user.can_add_marks,
                can_edit_marks: user.can_edit_marks,
                can_delete_marks: user.can_delete_marks,
                can_view_all_students: user.can_view_all_students
            };
        } else if (user.role === 'student') {
            responseData.user.student_id = user.student_id;
            responseData.user.name = user.student_name;
            responseData.user.roll_number = user.roll_number;
            responseData.user.class = user.class;
            responseData.user.section = user.section;
        } else if (user.role === 'admin') {
            responseData.user.name = user.username; // Admin name defaults to username
        }

        res.json(responseData);

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error during login',
            error: error.message 
        });
    }
};

// Create first admin (public route)
exports.createFirstAdmin = async (req, res) => {
    try {
        // Check if any admin already exists
        const [admins] = await db.query(
            "SELECT * FROM users WHERE role = 'admin'"
        );

        if (admins.length > 0) {
            return res.status(400).json({ 
                success: false, 
                message: 'Admin account already exists' 
            });
        }

        const { username, password, name, email } = req.body;

        // Validate input
        if (!username || !password || !name || !email) {
            return res.status(400).json({ 
                success: false, 
                message: 'All required fields must be provided' 
            });
        }

        // Convert username to lowercase for case-insensitive comparison
        const lowerCaseUsername = username.toLowerCase();

        // Check if username already exists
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
            `INSERT INTO users (username, password, role) VALUES (?, ?, 'admin')`,
            [lowerCaseUsername, hashedPassword]
        );

        res.status(201).json({ 
            success: true, 
            message: 'Admin account created successfully',
            user_id: userResult.insertId
        });

    } catch (error) {
        console.error('Create first admin error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error during admin creation',
            error: error.message 
        });
    }
};

// Signup for Students
exports.signupStudent = async (req, res) => {
    try {
        const { username, password, roll_number, name, className, section, email, phone } = req.body;

        // Validate input
        if (!username || !password || !roll_number || !name || !className || !section || !email) {
            return res.status(400).json({ 
                success: false, 
                message: 'All required fields must be provided' 
            });
        }

        // Convert username to lowercase for case-insensitive comparison
        const lowerCaseUsername = username.toLowerCase();

        // Check if username already exists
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

        // Check if roll number already exists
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

        // Insert into users table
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
            message: 'Student registered successfully',
            student_id: studentResult.insertId,
            user_id: userId
        });

    } catch (error) {
        console.error('Student signup error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error during signup',
            error: error.message 
        });
    }
};

// Signup for Teachers
exports.signupTeacher = async (req, res) => {
    try {
        const { username, password, name, subject, email, phone } = req.body;

        // Validate input
        if (!username || !password || !name || !subject || !email) {
            return res.status(400).json({ 
                success: false, 
                message: 'All required fields must be provided' 
            });
        }

        // Convert username to lowercase for case-insensitive comparison
        const lowerCaseUsername = username.toLowerCase();

        // Check if username already exists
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

        // Create default permissions for new teacher
        await db.query(
            `INSERT INTO teacher_permissions 
             (teacher_id, can_add_marks, can_edit_marks, can_delete_marks, can_view_all_students)
             VALUES (?, 1, 1, 0, 1)`,
            [teacherId]
        );

        res.status(201).json({ 
            success: true, 
            message: 'Teacher registered successfully',
            teacher_id: teacherId,
            user_id: userId
        });

    } catch (error) {
        console.error('Teacher signup error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error during signup',
            error: error.message 
        });
    }
};

// Signup for Admin (restricted - requires admin token)
exports.signupAdmin = async (req, res) => {
    try {
        const { username, password, name, email } = req.body;

        // Validate input
        if (!username || !password || !name || !email) {
            return res.status(400).json({ 
                success: false, 
                message: 'All required fields must be provided' 
            });
        }

        // Convert username to lowercase for case-insensitive comparison
        const lowerCaseUsername = username.toLowerCase();

        // Check if username already exists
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
            `INSERT INTO users (username, password, role) VALUES (?, ?, 'admin')`,
            [lowerCaseUsername, hashedPassword]
        );

        res.status(201).json({ 
            success: true, 
            message: 'Admin registered successfully',
            user_id: userResult.insertId
        });

    } catch (error) {
        console.error('Admin signup error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error during signup',
            error: error.message 
        });
    }
};

// Get user profile
exports.getProfile = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const [users] = await db.query(
            `SELECT u.user_id, u.username, u.role,
                    t.teacher_id, t.name as teacher_name, t.subject, t.email as teacher_email,
                    s.student_id, s.name as student_name, s.roll_number, s.class, s.section, s.email as student_email
             FROM users u
             LEFT JOIN teachers t ON u.user_id = t.user_id
             LEFT JOIN students s ON u.user_id = s.user_id
             WHERE u.user_id = ?`,
            [userId]
        );

        if (users.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'User not found' 
            });
        }

        res.json({ 
            success: true, 
            user: users[0] 
        });

    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Error fetching profile',
            error: error.message 
        });
    }
};