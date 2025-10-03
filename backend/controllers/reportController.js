const db = require('../config/database');
const ExcelJS = require('exceljs');

exports.createReport = async (req, res) => {
    try {
        const {
            faculty_name, class_name, week_of_reporting, date_of_lecture,
            course_name, course_code, actual_students_present,
            total_registered_students, venue, scheduled_lecture_time, topic_taught,
            learning_outcomes, lecturer_recommendations
        } = req.body;

        console.log('📝 Creating report for lecturer:', req.user.id);
        console.log('Report data:', {
            faculty_name, class_name, course_name, course_code
        });

        // Validate required fields
        const requiredFields = [
            'faculty_name', 'class_name', 'week_of_reporting', 'date_of_lecture',
            'course_name', 'course_code', 'actual_students_present',
            'total_registered_students', 'venue', 'scheduled_lecture_time', 
            'topic_taught', 'learning_outcomes'
        ];

        const missingFields = requiredFields.filter(field => !req.body[field]);
        if (missingFields.length > 0) {
            return res.status(400).json({ 
                error: `Missing required fields: ${missingFields.join(', ')}` 
            });
        }

        const result = await db.query(
            `INSERT INTO reports (
                faculty_name, class_name, week_of_reporting, date_of_lecture,
                course_name, course_code, lecturer_name, lecturer_id, actual_students_present,
                total_registered_students, venue, scheduled_lecture_time, topic_taught,
                learning_outcomes, lecturer_recommendations
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
            RETURNING *`,
            [
                faculty_name, class_name, week_of_reporting, date_of_lecture,
                course_name, course_code, req.user.name, req.user.id, 
                parseInt(actual_students_present),
                parseInt(total_registered_students), 
                venue, scheduled_lecture_time, topic_taught,
                learning_outcomes, lecturer_recommendations || ''
            ]
        );

        console.log('✅ Report created successfully, ID:', result.rows[0].id);
        
        res.status(201).json({
            success: true,
            message: 'Report submitted successfully!',
            report: result.rows[0]
        });

    } catch (error) {
        console.error('❌ Create report error:', error);
        
        // Handle specific database errors
        if (error.code === '23505') { // Unique violation
            return res.status(400).json({ 
                error: 'A report with similar details already exists.' 
            });
        }
        
        res.status(500).json({ 
            error: 'Failed to create report. Please try again.',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// Get reports for PRL (their stream)
exports.getPRLReports = async (req, res) => {
    try {
        console.log('📋 Fetching reports for PRL:', {
            prl_id: req.user.id,
            faculty: req.user.faculty,
            stream: req.user.stream
        });

        const result = await db.query(`
            SELECT r.*, u.name as lecturer_name 
            FROM reports r 
            JOIN users u ON r.lecturer_id = u.id 
            WHERE r.faculty_name = $1 AND r.course_code IN (
                SELECT course_code FROM courses WHERE stream = $2
            )
            ORDER BY r.created_at DESC
        `, [req.user.faculty, req.user.stream]);

        console.log(`✅ Found ${result.rows.length} reports for PRL ${req.user.id}`);
        
        res.json({
            success: true,
            count: result.rows.length,
            reports: result.rows
        });

    } catch (error) {
        console.error('❌ Get PRL reports error:', error);
        res.status(500).json({ 
            success: false,
            error: 'Failed to fetch reports',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

exports.getMyReports = async (req, res) => {
    try {
        console.log('📋 Fetching reports for lecturer:', {
            lecturer_id: req.user.id,
            lecturer_name: req.user.name
        });

        const result = await db.query(
            `SELECT r.*, u.name as lecturer_name 
             FROM reports r 
             JOIN users u ON r.lecturer_id = u.id 
             WHERE r.lecturer_id = $1 
             ORDER BY r.created_at DESC`,
            [req.user.id]
        );

        console.log(`✅ Found ${result.rows.length} reports for lecturer ${req.user.id}`);
        
        // Return consistent response structure
        res.json({
            success: true,
            count: result.rows.length,
            reports: result.rows
        });

    } catch (error) {
        console.error('❌ Get my reports error:', error);
        res.status(500).json({ 
            success: false,
            error: 'Failed to fetch reports',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

exports.getMyRatings = async (req, res) => {
    try {
        const result = await db.query(`
            SELECT r.*, rep.course_name, rep.course_code, rep.lecturer_name, rep.topic_taught
            FROM ratings r
            LEFT JOIN reports rep ON r.report_id = rep.id
            WHERE r.student_id = $1
            ORDER BY r.created_at DESC
        `, [req.user.id]);

        res.json(result.rows);
    } catch (error) {
        console.error('Get my ratings error:', error);
        res.status(500).json({ error: 'Server error while fetching ratings' });
    }
};

exports.getAllReports = async (req, res) => {
    try {
        let query = 'SELECT r.*, u.name as lecturer_name FROM reports r JOIN users u ON r.lecturer_id = u.id';
        let params = [];
        
        if (req.user.role === 'prl') {
            query += ' WHERE r.faculty_name = $1 AND r.course_code IN (SELECT course_code FROM courses WHERE stream = $2)';
            params = [req.user.faculty, req.user.stream];
        } else if (req.user.role === 'student') {
            query += ' WHERE r.faculty_name = $1';
            params = [req.user.faculty];
        } else if (req.user.role === 'lecturer') {
            query += ' WHERE r.lecturer_id = $1';
            params = [req.user.id];
        }
        
        query += ' ORDER BY r.created_at DESC';
        
        const result = await db.query(query, params);
        res.json(result.rows);
    } catch (error) {
        console.error('Get all reports error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

exports.addFeedback = async (req, res) => {
    try {
        const { reportId } = req.params;
        const { feedback } = req.body;

        const result = await db.query(
            'UPDATE reports SET prl_feedback = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
            [feedback, reportId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Report not found' });
        }

        res.json({
            success: true,
            message: 'Feedback added successfully',
            report: result.rows[0]
        });
    } catch (error) {
        console.error('Add feedback error:', error);
        res.status(500).json({ error: 'Server error while adding feedback' });
    }
};

// COMPLETE EXPORT REPORTS FUNCTION
exports.exportReports = async (req, res) => {
    try {
        console.log('📊 Exporting reports to Excel...');
        
        // Get reports based on user role
        let query = 'SELECT r.*, u.name as lecturer_name FROM reports r JOIN users u ON r.lecturer_id = u.id';
        let params = [];
        
        if (req.user.role === 'prl') {
            query += ' WHERE r.faculty_name = $1 AND r.course_code IN (SELECT course_code FROM courses WHERE stream = $2)';
            params = [req.user.faculty, req.user.stream];
        } else if (req.user.role === 'lecturer') {
            query += ' WHERE r.lecturer_id = $1';
            params = [req.user.id];
        } else if (req.user.role === 'pl') {
            // Program Leader can see all reports in their faculty
            query += ' WHERE r.faculty_name = $1';
            params = [req.user.faculty];
        }
        
        query += ' ORDER BY r.created_at DESC';
        
        const result = await db.query(query, params);
        const reports = result.rows;

        if (reports.length === 0) {
            return res.status(404).json({ error: 'No reports found to export' });
        }

        // Create a new workbook
        const workbook = new ExcelJS.Workbook();
        workbook.creator = 'LUCT Reporting System';
        workbook.created = new Date();

        // Create worksheet
        const worksheet = workbook.addWorksheet('Lecture Reports');

        // Define columns with headers
        worksheet.columns = [
            { header: 'ID', key: 'id', width: 10 },
            { header: 'Faculty', key: 'faculty_name', width: 20 },
            { header: 'Class', key: 'class_name', width: 15 },
            { header: 'Course Code', key: 'course_code', width: 15 },
            { header: 'Course Name', key: 'course_name', width: 25 },
            { header: 'Lecturer', key: 'lecturer_name', width: 20 },
            { header: 'Week', key: 'week_of_reporting', width: 15 },
            { header: 'Date', key: 'date_of_lecture', width: 12 },
            { header: 'Time', key: 'scheduled_lecture_time', width: 15 },
            { header: 'Venue', key: 'venue', width: 15 },
            { header: 'Present', key: 'actual_students_present', width: 8 },
            { header: 'Total', key: 'total_registered_students', width: 8 },
            { header: 'Attendance %', key: 'attendance_rate', width: 12 },
            { header: 'Topic', key: 'topic_taught', width: 30 },
            { header: 'Learning Outcomes', key: 'learning_outcomes', width: 40 },
            { header: 'Recommendations', key: 'lecturer_recommendations', width: 40 },
            { header: 'PRL Feedback', key: 'prl_feedback', width: 40 },
            { header: 'Created Date', key: 'created_at', width: 15 }
        ];

        // Style the header row
        const headerRow = worksheet.getRow(1);
        headerRow.font = { bold: true, color: { argb: 'FFFFFF' }, size: 12 };
        headerRow.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: '4472C4' } // Blue color
        };
        headerRow.alignment = { vertical: 'middle', horizontal: 'center' };
        headerRow.height = 25;

        // Add data rows
        reports.forEach((report, index) => {
            const attendanceRate = report.total_registered_students > 0 
                ? (report.actual_students_present / report.total_registered_students) * 100 
                : 0;

            const row = worksheet.addRow({
                id: report.id,
                faculty_name: report.faculty_name,
                class_name: report.class_name,
                course_code: report.course_code,
                course_name: report.course_name,
                lecturer_name: report.lecturer_name,
                week_of_reporting: report.week_of_reporting,
                date_of_lecture: new Date(report.date_of_lecture).toLocaleDateString(),
                scheduled_lecture_time: report.scheduled_lecture_time,
                venue: report.venue,
                actual_students_present: report.actual_students_present,
                total_registered_students: report.total_registered_students,
                attendance_rate: `${attendanceRate.toFixed(1)}%`,
                topic_taught: report.topic_taught,
                learning_outcomes: report.learning_outcomes,
                lecturer_recommendations: report.lecturer_recommendations || 'None',
                prl_feedback: report.prl_feedback || 'None',
                created_at: new Date(report.created_at).toLocaleDateString()
            });

            // Alternate row colors for better readability
            if (index % 2 === 0) {
                row.fill = {
                    type: 'pattern',
                    pattern: 'solid',
                    fgColor: { argb: 'F8F9FA' } // Light gray
                };
            }

            row.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };
            row.height = 20;
        });

        // Auto-filter for Excel functionality
        worksheet.autoFilter = {
            from: 'A1',
            to: `R${reports.length + 1}`
        };

        // Freeze header row
        worksheet.views = [
            { state: 'frozen', xSplit: 0, ySplit: 1 }
        ];

        // Set response headers
        const filename = `luct-reports-${new Date().toISOString().split('T')[0]}.xlsx`;
        
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
        res.setHeader('Content-Length', ''); // Let Express handle content length

        // Write workbook to response
        await workbook.xlsx.write(res);
        
        console.log(`✅ Successfully exported ${reports.length} reports to Excel`);
        
        res.end();

    } catch (error) {
        console.error('❌ Export reports error:', error);
        res.status(500).json({ 
            error: 'Failed to export reports to Excel',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

exports.searchReports = async (req, res) => {
    try {
        const { q: searchTerm } = req.query;
        
        if (!searchTerm) {
            return res.status(400).json({ error: 'Search term is required' });
        }

        let query = `
            SELECT r.*, u.name as lecturer_name 
            FROM reports r 
            JOIN users u ON r.lecturer_id = u.id 
            WHERE r.course_name ILIKE $1 OR r.course_code ILIKE $1 OR r.topic_taught ILIKE $1 OR u.name ILIKE $1
        `;
        let params = [`%${searchTerm}%`];
        
        // Role-based filtering
        if (req.user.role === 'prl') {
            query += ' AND r.faculty_name = $2 AND r.course_code IN (SELECT course_code FROM courses WHERE stream = $3)';
            params.push(req.user.faculty, req.user.stream);
        } else if (req.user.role === 'student') {
            query += ' AND r.faculty_name = $2';
            params.push(req.user.faculty);
        } else if (req.user.role === 'lecturer') {
            query += ' AND r.lecturer_id = $2';
            params.push(req.user.id);
        }
        
        query += ' ORDER BY r.created_at DESC';
        
        const result = await db.query(query, params);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getStudentReports = async (req, res) => {
    try {
        console.log('Fetching reports for student:', req.user.id, 'Faculty:', req.user.faculty);
        
        // Get reports for student's faculty
        const result = await db.query(`
            SELECT r.*, u.name as lecturer_name 
            FROM reports r 
            JOIN users u ON r.lecturer_id = u.id 
            WHERE r.faculty_name = $1
            ORDER BY r.created_at DESC
        `, [req.user.faculty]);
        
        console.log(`Found ${result.rows.length} reports for student`);
        res.json(result.rows);
    } catch (error) {
        console.error('Get student reports error:', error);
        res.status(500).json({ 
            error: 'Server error while fetching reports',
            details: error.message 
        });
    }
};