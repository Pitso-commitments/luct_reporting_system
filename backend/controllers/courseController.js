const db = require('../config/database');

// Update the getMyCourses method
// In courseController.js - update getMyCourses method for students
exports.getMyCourses = async (req, res) => {
    try {
        let query = '';
        let params = [];

        if (req.user.role === 'lecturer') {
            query = 'SELECT * FROM courses WHERE assigned_lecturer_id = $1';
            params = [req.user.id];
        } else if (req.user.role === 'student') {
            query = `SELECT c.*, u.name as lecturer_name, e.enrolled_at
                     FROM courses c 
                     JOIN enrollments e ON c.id = e.course_id 
                     LEFT JOIN users u ON c.assigned_lecturer_id = u.id
                     WHERE e.student_id = $1
                     ORDER BY c.course_name`;
            params = [req.user.id];
        } else if (req.user.role === 'prl') {
            query = 'SELECT * FROM courses WHERE stream = $1';
            params = [req.user.stream];
        } else {
            query = 'SELECT c.*, u.name as lecturer_name FROM courses c LEFT JOIN users u ON c.assigned_lecturer_id = u.id';
        }

        const result = await db.query(query, params);
        res.json(result.rows);
    } catch (error) {
        console.error('Get courses error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};
exports.createCourse = async (req, res) => {
    try {
        const { course_code, course_name, faculty, stream, total_registered_students, assigned_lecturer_id } = req.body;

        const result = await db.query(
            `INSERT INTO courses (course_code, course_name, faculty, stream, total_registered_students, assigned_lecturer_id, program_leader_id) 
             VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
            [course_code, course_name, faculty, stream, total_registered_students, assigned_lecturer_id, req.user.id]
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.assignLecturer = async (req, res) => {
    try {
        const { courseId } = req.params;
        const { lecturerId } = req.body;

        const result = await db.query(
            'UPDATE courses SET assigned_lecturer_id = $1 WHERE id = $2 RETURNING *',
            [lecturerId, courseId]
        );

        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Get all courses available for students in their faculty
// In courseController.js - update getAvailableCourses method
exports.getAvailableCourses = async (req, res) => {
    try {
        console.log('📚 Fetching available courses for student:', req.user.id);
        
        // Get all courses that student is NOT enrolled in
        const result = await db.query(`
            SELECT c.*, u.name as lecturer_name 
            FROM courses c 
            LEFT JOIN users u ON c.assigned_lecturer_id = u.id 
            WHERE c.id NOT IN (
                SELECT course_id FROM enrollments WHERE student_id = $1
            )
            ORDER BY c.course_name
        `, [req.user.id]);
        
        console.log(`✅ Found ${result.rows.length} available courses`);
        res.json(result.rows);
    } catch (error) {
        console.error('Get available courses error:', error);
        res.status(500).json({ error: 'Server error while fetching available courses' });
    }
};

// Enroll student in a course
// In courseController.js - update enrollInCourse method
exports.enrollInCourse = async (req, res) => {
    try {
        const { courseId } = req.params;
        const studentId = req.user.id;

        console.log('🎓 Enrolling student:', studentId, 'in course:', courseId);

        // Check if course exists
        const courseResult = await db.query('SELECT * FROM courses WHERE id = $1', [courseId]);
        if (courseResult.rows.length === 0) {
            return res.status(404).json({ error: 'Course not found' });
        }

        const course = courseResult.rows[0];

        // Check if student is already enrolled
        const existingEnrollment = await db.query(
            'SELECT id FROM enrollments WHERE student_id = $1 AND course_id = $2',
            [studentId, courseId]
        );

        if (existingEnrollment.rows.length > 0) {
            return res.status(400).json({ error: 'You are already enrolled in this course' });
        }

        // Enroll the student (removed faculty restriction)
        const enrollmentResult = await db.query(
            'INSERT INTO enrollments (student_id, course_id) VALUES ($1, $2) RETURNING *',
            [studentId, courseId]
        );

        console.log('✅ Student enrolled successfully');
        res.status(201).json({
            success: true,
            message: `Successfully enrolled in ${course.course_name}`,
            enrollment: enrollmentResult.rows[0],
            course: course
        });

    } catch (error) {
        console.error('Enroll in course error:', error);
        
        if (error.code === '23503') { // Foreign key violation
            return res.status(400).json({ error: 'Invalid course or student' });
        }
        
        res.status(500).json({ error: 'Server error during enrollment' });
    }
};
// Get student's enrolled courses
exports.getMyEnrolledCourses = async (req, res) => {
    try {
        const studentId = req.user.id;
        
        console.log('📖 Fetching enrolled courses for student:', studentId);
        
        const result = await db.query(`
            SELECT c.*, u.name as lecturer_name, e.enrolled_at
            FROM courses c
            JOIN enrollments e ON c.id = e.course_id
            LEFT JOIN users u ON c.assigned_lecturer_id = u.id
            WHERE e.student_id = $1
            ORDER BY c.course_name
        `, [studentId]);

        console.log(`✅ Found ${result.rows.length} enrolled courses`);
        res.json(result.rows);
    } catch (error) {
        console.error('Get enrolled courses error:', error);
        res.status(500).json({ error: 'Server error while fetching enrolled courses' });
    }
};

// Get lecturers for rating
exports.getAllLecturers = async (req, res) => {
    try {
        const result = await db.query(`
            SELECT id, name, email, faculty, stream, created_at
            FROM users 
            WHERE role = 'lecturer' AND faculty = $1
            ORDER BY name
        `, [req.user.faculty]);
        
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getLecturers = async (req, res) => {
    try {
        const result = await db.query(
            'SELECT id, name, email FROM users WHERE role = $1',
            ['lecturer']
        );
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};