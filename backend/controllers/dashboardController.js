const db = require('../config/database');

exports.getGuestDashboard = async (req, res) => {
    try {
        console.log('🎯 Loading guest dashboard...');

        // Get recent reports with more details
        const reportsResult = await db.query(`
            SELECT 
                r.*, 
                u.name as lecturer_name,
                u.faculty as lecturer_faculty,
                COUNT(rt.id) as rating_count,
                COALESCE(AVG(rt.rating), 0) as avg_rating
            FROM reports r 
            JOIN users u ON r.lecturer_id = u.id 
            LEFT JOIN ratings rt ON r.id = rt.report_id
            GROUP BY r.id, u.name, u.faculty
            ORDER BY r.created_at DESC 
            LIMIT 8
        `);

        // Get comprehensive statistics
        const statsResult = await db.query(`
            SELECT 
                COUNT(*) as total_reports,
                ROUND(AVG(actual_students_present)) as avg_attendance,
                COUNT(DISTINCT course_code) as total_courses,
                COUNT(DISTINCT lecturer_id) as total_lecturers,
                COUNT(DISTINCT faculty_name) as total_faculties,
                SUM(actual_students_present) as total_students_taught,
                MAX(created_at) as last_report_date
            FROM reports
        `);

        // Get top rated lectures
        const topRatedResult = await db.query(`
            SELECT 
                r.course_name,
                r.course_code,
                u.name as lecturer_name,
                ROUND(AVG(rt.rating), 1) as avg_rating,
                COUNT(rt.id) as total_ratings
            FROM reports r
            JOIN ratings rt ON r.id = rt.report_id
            JOIN users u ON r.lecturer_id = u.id
            GROUP BY r.id, r.course_name, r.course_code, u.name
            HAVING COUNT(rt.id) >= 3
            ORDER BY avg_rating DESC
            LIMIT 6
        `);

        const stats = statsResult.rows[0] || {
            total_reports: 0,
            avg_attendance: 0,
            total_courses: 0,
            total_lecturers: 0,
            total_faculties: 0,
            total_students_taught: 0
        };

        // Add engagement metrics
        const engagementStats = {
            systemAdoption: Math.min(100, (stats.total_reports / 50) * 100), // Progress towards goal
            studentSatisfaction: topRatedResult.rows.length > 0 ? 
                Math.round(topRatedResult.rows[0].avg_rating * 20) : 75, // Convert to percentage
            facultyEngagement: Math.min(100, (stats.total_lecturers / 20) * 100)
        };

        res.json({ 
            success: true,
            welcomeMessage: "Welcome to LUCT Reporting System 🎓",
            subtitle: "Transparent Academic Reporting & Performance Tracking",
            reports: reportsResult.rows || [],
            topRated: topRatedResult.rows || [],
            stats: {
                ...stats,
                ...engagementStats
            },
            features: [
                {
                    icon: "📊",
                    title: "Real-time Analytics",
                    description: "Live attendance tracking and performance metrics"
                },
                {
                    icon: "⭐",
                    title: "Student Feedback",
                    description: "Rate lectures and provide valuable feedback"
                },
                {
                    icon: "👨‍🏫",
                    title: "Lecturer Insights",
                    description: "Comprehensive reporting and performance analysis"
                },
                {
                    icon: "🎯",
                    title: "Quality Assurance",
                    description: "PRL feedback and continuous improvement"
                }
            ],
            callToAction: {
                title: "Join Our Academic Community",
                description: "Login to access personalized dashboards and contribute to academic excellence",
                buttons: [
                    { text: "Student Login", type: "success", icon: "🎓" },
                    { text: "Lecturer Portal", type: "primary", icon: "👨‍🏫" },
                    { text: "Admin Access", type: "info", icon: "⚡" }
                ]
            }
        });
    } catch (error) {
        console.error('❌ Guest dashboard error:', error);
        res.status(500).json({ 
            success: false,
            error: 'Failed to load dashboard data',
            features: [ // Fallback features even on error
                {
                    icon: "📊",
                    title: "Academic Analytics",
                    description: "Comprehensive reporting system"
                },
                {
                    icon: "⭐",
                    title: "Quality Feedback",
                    description: "Student-led lecture ratings"
                }
            ]
        });
    }
};

exports.getUserDashboard = async (req, res) => {
    try {
        const userId = req.user.id;
        const userRole = req.user.role;
        const userName = req.user.name;
        
        console.log(`🎯 Loading personalized dashboard for ${userRole}: ${userName}`);

        let stats = {};
        let recentData = [];
        let quickActions = [];
        let achievements = [];
        let insights = [];
        let weeklyTrends = [];

        // Common weekly trends calculation
        const trendsResult = await db.query(`
            SELECT 
                DATE_TRUNC('week', created_at) as week,
                COUNT(*) as report_count
            FROM reports 
            WHERE created_at >= NOW() - INTERVAL '30 days'
            GROUP BY week
            ORDER BY week DESC
            LIMIT 4
        `);

        weeklyTrends = trendsResult.rows;

        // Role-specific dashboard data
        if (userRole === 'lecturer') {
            // Enhanced Lecturer Dashboard
            const reportsResult = await db.query(
                'SELECT COUNT(*) as total_reports FROM reports WHERE lecturer_id = $1',
                [userId]
            );
            
            const attendanceResult = await db.query(`
                SELECT 
                    ROUND(AVG(actual_students_present)) as avg_attendance,
                    SUM(actual_students_present) as total_students,
                    COUNT(DISTINCT course_code) as courses_taught,
                    COUNT(DISTINCT class_name) as classes_taught,
                    MAX(created_at) as last_report
                FROM reports WHERE lecturer_id = $1
            `, [userId]);

            const ratingResult = await db.query(`
                SELECT 
                    ROUND(AVG(rt.rating), 1) as avg_rating,
                    COUNT(rt.id) as total_ratings,
                    COUNT(DISTINCT rt.student_id) as unique_students
                FROM ratings rt
                JOIN reports r ON rt.report_id = r.id
                WHERE r.lecturer_id = $1
            `, [userId]);

            const recentReports = await db.query(
                `SELECT 
                    r.*, 
                    COUNT(rt.id) as rating_count,
                    ROUND(AVG(rt.rating), 1) as avg_rating
                 FROM reports r 
                 LEFT JOIN ratings rt ON r.id = rt.report_id 
                 WHERE r.lecturer_id = $1 
                 GROUP BY r.id 
                 ORDER BY r.created_at DESC 
                 LIMIT 6`,
                [userId]
            );

            stats = {
                totalReports: parseInt(reportsResult.rows[0].total_reports) || 0,
                avgAttendance: Math.round(attendanceResult.rows[0].avg_attendance) || 0,
                totalStudents: parseInt(attendanceResult.rows[0].total_students) || 0,
                coursesTaught: parseInt(attendanceResult.rows[0].courses_taught) || 0,
                classesTaught: parseInt(attendanceResult.rows[0].classes_taught) || 0,
                avgRating: ratingResult.rows[0].avg_rating || "No ratings",
                totalRatings: parseInt(ratingResult.rows[0].total_ratings) || 0,
                engagementScore: Math.min(100, (parseInt(reportsResult.rows[0].total_reports) / 10) * 100)
            };

            recentData = recentReports.rows;
            
            quickActions = [
                { label: '📝 Create New Report', path: '/lecturer/dashboard?tab=create', type: 'primary', description: 'Submit lecture details' },
                { label: '📋 View My Reports', path: '/lecturer/dashboard?tab=view', type: 'secondary', description: 'Review past submissions' },
                { label: '⭐ Student Feedback', path: '/lecturer/dashboard?tab=ratings', type: 'success', description: 'See student ratings' },
                { label: '📊 Analytics', path: '/lecturer/dashboard', type: 'info', description: 'Performance insights' }
            ];

            achievements = [
                { icon: '🚀', title: 'Active Contributor', achieved: stats.totalReports > 5 },
                { icon: '⭐', title: 'Rated Lecturer', achieved: stats.totalRatings > 0 },
                { icon: '👥', title: 'Class Leader', achieved: stats.totalStudents > 100 },
                { icon: '📈', title: 'Consistent Reporter', achieved: stats.totalReports > 10 }
            ];

            insights = [
                { 
                    icon: '🎯', 
                    title: 'Attendance Trend', 
                    value: stats.avgAttendance > 75 ? 'High' : 'Moderate',
                    trend: 'positive'
                },
                { 
                    icon: '💬', 
                    title: 'Student Engagement', 
                    value: stats.totalRatings > 5 ? 'Active' : 'Growing',
                    trend: 'neutral'
                }
            ];

        } else if (userRole === 'student') {
            // Enhanced Student Dashboard
            const coursesResult = await db.query(
                'SELECT COUNT(*) as total_courses FROM enrollments WHERE student_id = $1',
                [userId]
            );
            
            const attendanceResult = await db.query(`
                SELECT 
                    COUNT(DISTINCT r.id) as classes_attended,
                    ROUND(AVG(r.actual_students_present::float / r.total_registered_students) * 100) as avg_attendance_rate,
                    COUNT(DISTINCT r.course_code) as active_courses
                FROM reports r
                JOIN enrollments e ON r.course_code IN (
                    SELECT c.course_code FROM courses c WHERE c.id = e.course_id
                )
                WHERE e.student_id = $1
            `, [userId]);

            const ratingResult = await db.query(
                'SELECT COUNT(*) as ratings_given FROM ratings WHERE student_id = $1',
                [userId]
            );

            const recentRatings = await db.query(`
                SELECT 
                    rt.*, 
                    r.course_name, 
                    r.course_code,
                    r.lecturer_name
                FROM ratings rt 
                JOIN reports r ON rt.report_id = r.id 
                WHERE rt.student_id = $1 
                ORDER BY rt.created_at DESC 
                LIMIT 6
            `, [userId]);

            const upcomingReports = await db.query(`
                SELECT DISTINCT 
                    c.course_name,
                    c.course_code,
                    c.assigned_lecturer_id
                FROM enrollments e
                JOIN courses c ON e.course_id = c.id
                WHERE e.student_id = $1
                LIMIT 4
            `, [userId]);

            stats = {
                totalCourses: parseInt(coursesResult.rows[0].total_courses) || 0,
                classesAttended: parseInt(attendanceResult.rows[0].classes_attended) || 0,
                avgAttendanceRate: Math.round(attendanceResult.rows[0].avg_attendance_rate) || 0,
                activeCourses: parseInt(attendanceResult.rows[0].active_courses) || 0,
                ratingsGiven: parseInt(ratingResult.rows[0].ratings_given) || 0,
                participationScore: Math.min(100, (parseInt(ratingResult.rows[0].ratings_given) / stats.totalCourses) * 100) || 0
            };

            recentData = recentRatings.rows;
            
            quickActions = [
                { label: '📚 Course Enrollment', path: '/student/dashboard?tab=enroll', type: 'primary', description: 'Browse available courses' },
                { label: '📊 My Attendance', path: '/student/dashboard?tab=attendance', type: 'info', description: 'View attendance records' },
                { label: '⭐ Rate Lectures', path: '/student/dashboard?tab=rate', type: 'success', description: 'Provide feedback' },
                { label: '🎓 My Courses', path: '/student/dashboard?tab=courses', type: 'secondary', description: 'Manage enrolled courses' }
            ];

            achievements = [
                { icon: '🎓', title: 'Active Learner', achieved: stats.totalCourses > 0 },
                { icon: '💬', title: 'Feedback Provider', achieved: stats.ratingsGiven > 0 },
                { icon: '📊', title: 'Regular Attendee', achieved: stats.avgAttendanceRate > 80 },
                { icon: '⭐', title: 'Engaged Student', achieved: stats.ratingsGiven > 3 }
            ];

            insights = [
                { 
                    icon: '📈', 
                    title: 'Learning Progress', 
                    value: stats.activeCourses > 0 ? 'Active' : 'Get Started',
                    trend: 'positive'
                },
                { 
                    icon: '🎯', 
                    title: 'Feedback Impact', 
                    value: stats.ratingsGiven > 2 ? 'Contributor' : 'Beginner',
                    trend: 'neutral'
                }
            ];

        } else if (userRole === 'prl') {
            // Enhanced PRL Dashboard
            const reportsResult = await db.query(`
                SELECT COUNT(*) as total_reports 
                FROM reports r 
                WHERE r.faculty_name = $1 AND r.course_code IN (
                    SELECT course_code FROM courses WHERE stream = $2
                )
            `, [req.user.faculty, req.user.stream]);

            const feedbackResult = await db.query(`
                SELECT 
                    COUNT(*) as total_reports,
                    COUNT(prl_feedback) as feedback_given,
                    COUNT(DISTINCT lecturer_id) as lecturers_monitored
                FROM reports 
                WHERE faculty_name = $1
            `, [req.user.faculty]);

            const pendingFeedback = await db.query(`
                SELECT 
                    r.*, 
                    u.name as lecturer_name,
                    r.created_at as report_date
                FROM reports r
                JOIN users u ON r.lecturer_id = u.id
                WHERE r.faculty_name = $1 AND r.prl_feedback IS NULL
                ORDER BY r.created_at DESC
                LIMIT 6
            `, [req.user.faculty]);

            const performanceResult = await db.query(`
                SELECT 
                    ROUND(AVG(actual_students_present::float / total_registered_students) * 100) as avg_stream_attendance,
                    COUNT(DISTINCT course_code) as active_courses
                FROM reports 
                WHERE faculty_name = $1
            `, [req.user.faculty]);

            stats = {
                totalReports: parseInt(reportsResult.rows[0].total_reports) || 0,
                feedbackGiven: parseInt(feedbackResult.rows[0].feedback_given) || 0,
                pendingFeedback: parseInt(feedbackResult.rows[0].total_reports) - parseInt(feedbackResult.rows[0].feedback_given) || 0,
                lecturersMonitored: parseInt(feedbackResult.rows[0].lecturers_monitored) || 0,
                avgStreamAttendance: Math.round(performanceResult.rows[0].avg_stream_attendance) || 0,
                activeCourses: parseInt(performanceResult.rows[0].active_courses) || 0,
                feedbackProgress: Math.min(100, (parseInt(feedbackResult.rows[0].feedback_given) / parseInt(feedbackResult.rows[0].total_reports)) * 100) || 0
            };

            recentData = pendingFeedback.rows;
            
            quickActions = [
                { label: '📋 Review Reports', path: '/prl/dashboard?tab=reports', type: 'primary', description: 'Monitor lecture reports' },
                { label: '💬 Provide Feedback', path: '/prl/dashboard?tab=feedback', type: 'success', description: 'Guide lecturers' },
                { label: '📚 Stream Courses', path: '/prl/dashboard?tab=courses', type: 'info', description: 'View course overview' },
                { label: '📊 Analytics', path: '/prl/dashboard', type: 'secondary', description: 'Stream performance' }
            ];

            achievements = [
                { icon: '👁️', title: 'Quality Monitor', achieved: stats.feedbackGiven > 0 },
                { icon: '📈', title: 'Stream Leader', achieved: stats.lecturersMonitored > 2 },
                { icon: '💡', title: 'Mentor', achieved: stats.feedbackGiven > 5 },
                { icon: '🎯', title: 'Quality Champion', achieved: stats.feedbackProgress > 50 }
            ];

            insights = [
                { 
                    icon: '📊', 
                    title: 'Stream Performance', 
                    value: stats.avgStreamAttendance > 75 ? 'Excellent' : 'Good',
                    trend: 'positive'
                },
                { 
                    icon: '⏱️', 
                    title: 'Feedback Pace', 
                    value: stats.feedbackProgress > 70 ? 'Timely' : 'Catch Up',
                    trend: stats.feedbackProgress > 70 ? 'positive' : 'warning'
                }
            ];

        } else if (userRole === 'pl') {
            // Enhanced Program Leader Dashboard
            const coursesResult = await db.query(
                'SELECT COUNT(*) as total_courses FROM courses WHERE faculty = $1',
                [req.user.faculty]
            );
            
            const lecturersResult = await db.query(
                'SELECT COUNT(*) as total_lecturers FROM users WHERE role = $1 AND faculty = $2',
                ['lecturer', req.user.faculty]
            );

            const assignmentResult = await db.query(`
                SELECT 
                    COUNT(*) as total_courses,
                    COUNT(assigned_lecturer_id) as assigned_courses
                FROM courses 
                WHERE faculty = $1
            `, [req.user.faculty]);

            const reportStats = await db.query(`
                SELECT 
                    COUNT(*) as total_reports,
                    COUNT(DISTINCT lecturer_id) as active_lecturers
                FROM reports 
                WHERE faculty_name = $1
            `, [req.user.faculty]);

            const unassignedCourses = await db.query(`
                SELECT 
                    c.*,
                    c.created_at as course_added
                FROM courses c 
                WHERE c.faculty = $1 AND c.assigned_lecturer_id IS NULL
                ORDER BY c.created_at DESC 
                LIMIT 6
            `, [req.user.faculty]);

            stats = {
                totalCourses: parseInt(coursesResult.rows[0].total_courses) || 0,
                totalLecturers: parseInt(lecturersResult.rows[0].total_lecturers) || 0,
                assignedCourses: parseInt(assignmentResult.rows[0].assigned_courses) || 0,
                unassignedCourses: parseInt(assignmentResult.rows[0].total_courses) - parseInt(assignmentResult.rows[0].assigned_courses) || 0,
                totalReports: parseInt(reportStats.rows[0].total_reports) || 0,
                activeLecturers: parseInt(reportStats.rows[0].active_lecturers) || 0,
                assignmentRate: Math.round((parseInt(assignmentResult.rows[0].assigned_courses) / parseInt(assignmentResult.rows[0].total_courses)) * 100) || 0,
                facultyEngagement: Math.min(100, (parseInt(reportStats.rows[0].active_lecturers) / parseInt(lecturersResult.rows[0].total_lecturers)) * 100) || 0
            };

            recentData = unassignedCourses.rows;
            
            quickActions = [
                { label: '📚 Manage Courses', path: '/pl/dashboard?tab=courses', type: 'primary', description: 'Add/update courses' },
                { label: '👨‍🏫 Assign Lecturers', path: '/pl/dashboard?tab=assign', type: 'success', description: 'Course assignments' },
                { label: '📊 View Reports', path: '/pl/dashboard?tab=reports', type: 'info', description: 'Faculty analytics' },
                { label: '📈 Export Data', path: '/pl/dashboard?tab=export', type: 'secondary', description: 'Generate reports' }
            ];

            achievements = [
                { icon: '🏗️', title: 'Course Architect', achieved: stats.totalCourses > 5 },
                { icon: '🤝', title: 'Team Builder', achieved: stats.assignmentRate > 80 },
                { icon: '📋', title: 'Data Driven', achieved: stats.totalReports > 10 },
                { icon: '⭐', title: 'Faculty Leader', achieved: stats.facultyEngagement > 70 }
            ];

            insights = [
                { 
                    icon: '🎯', 
                    title: 'Assignment Status', 
                    value: stats.assignmentRate > 90 ? 'Optimal' : 'Needs Attention',
                    trend: stats.assignmentRate > 90 ? 'positive' : 'warning'
                },
                { 
                    icon: '📈', 
                    title: 'Faculty Activity', 
                    value: stats.facultyEngagement > 60 ? 'Active' : 'Developing',
                    trend: 'neutral'
                }
            ];
        }

        res.json({
            success: true,
            welcomeMessage: `Welcome back, ${userName}! 🎉`,
            subtitle: `Ready to continue your ${userRole} journey`,
            user: {
                id: req.user.id,
                name: req.user.name,
                role: req.user.role,
                faculty: req.user.faculty,
                stream: req.user.stream,
                joinDate: new Date().toISOString().split('T')[0] // Simulated join date
            },
            stats,
            recentData,
            quickActions,
            achievements: achievements.filter(a => a.achieved), // Only show achieved
            insights,
            weeklyTrends,
            motivationalQuote: getMotivationalQuote(userRole),
            systemUpdate: {
                version: "2.1.0",
                newFeatures: ["Enhanced Analytics", "Real-time Updates", "Mobile Responsive"],
                lastUpdate: "2024-12-01"
            },
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error('❌ User dashboard error:', error);
        res.status(500).json({ 
            success: false,
            error: 'Failed to load dashboard data',
            welcomeMessage: `Welcome back, ${req.user.name}!`,
            quickActions: [ // Fallback actions
                { label: '📊 Dashboard', path: '/dashboard', type: 'primary', description: 'Main dashboard' },
                { label: '📋 Reports', path: '/reports', type: 'secondary', description: 'View reports' }
            ]
        });
    }
};

// Helper function for motivational quotes
function getMotivationalQuote(role) {
    const quotes = {
        student: [
            "Education is the most powerful weapon which you can use to change the world. - Nelson Mandela",
            "The beautiful thing about learning is that no one can take it away from you. - B.B. King",
            "Your education is a dress rehearsal for a life that is yours to lead. - Nora Ephron"
        ],
        lecturer: [
            "A good teacher can inspire hope, ignite the imagination, and instill a love of learning. - Brad Henry",
            "Teaching is the greatest act of optimism. - Colleen Wilcox",
            "Education is not the filling of a pail, but the lighting of a fire. - William Butler Yeats"
        ],
        prl: [
            "Leadership is not about being in charge. It is about taking care of those in your charge. - Simon Sinek",
            "The function of leadership is to produce more leaders, not more followers. - Ralph Nader",
            "Quality is not an act, it is a habit. - Aristotle"
        ],
        pl: [
            "Programs must be written for people to read, and only incidentally for machines to execute. - Harold Abelson",
            "The art of programming is the art of organizing complexity. - Edsger W. Dijkstra",
            "First, solve the problem. Then, write the code. - John Johnson"
        ]
    };

    const roleQuotes = quotes[role] || quotes.student;
    return roleQuotes[Math.floor(Math.random() * roleQuotes.length)];
}