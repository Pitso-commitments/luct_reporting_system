const db = require('../config/database');

exports.addRating = async (req, res) => {
    try {
        const { reportId, rating, comment, type = 'lecture', lecturerId } = req.body;
        const studentId = req.user.id;

        console.log('📝 Adding rating:', { reportId, rating, comment, type, lecturerId, studentId });

        // Validate required fields
        if (!rating || rating < 1 || rating > 5) {
            return res.status(400).json({ error: 'Rating must be between 1 and 5' });
        }

        // For lecture ratings
        if (type === 'lecture') {
            if (!reportId) {
                return res.status(400).json({ error: 'Report ID is required for lecture ratings' });
            }

            // Check if student already rated this report
            const existingResult = await db.query(
                'SELECT id FROM ratings WHERE report_id = $1 AND student_id = $2 AND type = $3',
                [reportId, studentId, 'lecture']
            );

            if (existingResult.rows.length > 0) {
                return res.status(400).json({ error: 'You have already rated this lecture' });
            }

            // Insert lecture rating
            const result = await db.query(
                `INSERT INTO ratings (report_id, student_id, rating, comment, type, lecturer_id) 
                 VALUES ($1, $2, $3, $4, $5, 
                     (SELECT lecturer_id FROM reports WHERE id = $1)
                 ) 
                 RETURNING *`,
                [reportId, studentId, rating, comment, type]
            );

            res.status(201).json({
                success: true,
                message: 'Lecture rating submitted successfully!',
                rating: result.rows[0]
            });

        } 
        // For lecturer ratings
        else if (type === 'lecturer') {
            if (!lecturerId) {
                return res.status(400).json({ error: 'Lecturer ID is required for lecturer ratings' });
            }

            // Check if student already rated this lecturer
            const existingResult = await db.query(
                'SELECT id FROM ratings WHERE lecturer_id = $1 AND student_id = $2 AND type = $3',
                [lecturerId, studentId, 'lecturer']
            );

            if (existingResult.rows.length > 0) {
                return res.status(400).json({ error: 'You have already rated this lecturer' });
            }

            // Insert lecturer rating
            const result = await db.query(
                `INSERT INTO ratings (lecturer_id, student_id, rating, comment, type) 
                 VALUES ($1, $2, $3, $4, $5) 
                 RETURNING *`,
                [lecturerId, studentId, rating, comment, type]
            );

            res.status(201).json({
                success: true,
                message: 'Lecturer rating submitted successfully!',
                rating: result.rows[0]
            });
        } else {
            return res.status(400).json({ error: 'Invalid rating type' });
        }

    } catch (error) {
        console.error('❌ Error adding rating:', error);
        
        // Handle specific database errors
        if (error.code === '23503') { // Foreign key violation
            return res.status(400).json({ 
                error: 'Invalid report or lecturer reference' 
            });
        }
        if (error.code === '23502') { // Not null violation
            return res.status(400).json({ 
                error: 'Missing required fields' 
            });
        }
        
        res.status(500).json({ 
            error: 'Failed to submit rating',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

exports.getRatings = async (req, res) => {
    try {
        const { reportId } = req.params;
        
        const result = await db.query(`
            SELECT r.rating, r.comment, r.created_at, u.name as student_name 
            FROM ratings r 
            JOIN users u ON r.student_id = u.id 
            WHERE r.report_id = $1 AND r.type = 'lecture'
            ORDER BY r.created_at DESC
        `, [reportId]);

        res.json(result.rows);
    } catch (error) {
        console.error('Get ratings error:', error);
        res.status(500).json({ error: 'Server error while fetching ratings' });
    }
};

exports.getLecturerRatings = async (req, res) => {
    try {
        const { lecturerId } = req.params;
        
        console.log('📊 Fetching ratings for lecturer:', lecturerId);
        
        // Get ratings for lecturer's REPORTS (lecture ratings)
        const result = await db.query(`
            SELECT rt.*, 
                   r.course_name, r.course_code, r.topic_taught, r.class_name,
                   u.name as student_name
            FROM ratings rt
            JOIN reports r ON rt.report_id = r.id
            JOIN users u ON rt.student_id = u.id
            WHERE r.lecturer_id = $1 AND rt.type = 'lecture'
            ORDER BY rt.created_at DESC
        `, [lecturerId]);

        console.log(`✅ Found ${result.rows.length} ratings for lecturer ${lecturerId}`);
        
        res.json(result.rows);
    } catch (error) {
        console.error('Get lecturer ratings error:', error);
        res.status(500).json({ error: 'Server error while fetching lecturer ratings' });
    }
};

exports.getMyRatings = async (req, res) => {
    try {
        const result = await db.query(`
            SELECT r.*, 
                   rep.course_name, rep.course_code, rep.lecturer_name, rep.topic_taught,
                   lect.name as rated_lecturer_name
            FROM ratings r
            LEFT JOIN reports rep ON r.report_id = rep.id
            LEFT JOIN users lect ON r.lecturer_id = lect.id
            WHERE r.student_id = $1
            ORDER BY r.created_at DESC
        `, [req.user.id]);

        res.json(result.rows);
    } catch (error) {
        console.error('Get my ratings error:', error);
        res.status(500).json({ error: 'Server error while fetching your ratings' });
    }
};