const db = require('../config/database');

class Report {
    static async create(reportData) {
        const {
            faculty_name, class_name, week_of_reporting, date_of_lecture,
            course_name, course_code, lecturer_name, lecturer_id, actual_students_present,
            total_registered_students, venue, scheduled_lecture_time, topic_taught,
            learning_outcomes, lecturer_recommendations
        } = reportData;

        const [result] = await db.query(
            `INSERT INTO reports (
                faculty_name, class_name, week_of_reporting, date_of_lecture,
                course_name, course_code, lecturer_name, lecturer_id, actual_students_present,
                total_registered_students, venue, scheduled_lecture_time, topic_taught,
                learning_outcomes, lecturer_recommendations
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
            RETURNING *`,
            [
                faculty_name, class_name, week_of_reporting, date_of_lecture,
                course_name, course_code, lecturer_name, lecturer_id, actual_students_present,
                total_registered_students, venue, scheduled_lecture_time, topic_taught,
                learning_outcomes, lecturer_recommendations
            ]
        );
        return result[0];
    }

    static async findByLecturer(lecturerId) {
        const [reports] = await db.query(
            'SELECT * FROM reports WHERE lecturer_id = $1 ORDER BY created_at DESC',
            [lecturerId]
        );
        return reports;
    }

    static async findAll() {
        const [reports] = await db.query(`
            SELECT r.*, u.name as lecturer_name 
            FROM reports r 
            JOIN users u ON r.lecturer_id = u.id 
            ORDER BY r.created_at DESC
        `);
        return reports;
    }

    static async findByStream(faculty, stream) {
        const [reports] = await db.query(`
            SELECT r.*, u.name as lecturer_name 
            FROM reports r 
            JOIN users u ON r.lecturer_id = u.id 
            WHERE r.faculty_name = $1 AND r.course_code IN (
                SELECT course_code FROM courses WHERE stream = $2
            )
            ORDER BY r.created_at DESC
        `, [faculty, stream]);
        return reports;
    }

    static async addFeedback(reportId, feedback) {
        const [result] = await db.query(
            'UPDATE reports SET prl_feedback = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
            [feedback, reportId]
        );
        return result[0];
    }

    static async findById(reportId) {
        const [reports] = await db.query(`
            SELECT r.*, u.name as lecturer_name 
            FROM reports r 
            JOIN users u ON r.lecturer_id = u.id 
            WHERE r.id = $1
        `, [reportId]);
        return reports[0];
    }

    static async update(reportId, updateData) {
        const {
            actual_students_present, venue, topic_taught, learning_outcomes, lecturer_recommendations
        } = updateData;

        const [result] = await db.query(
            `UPDATE reports SET 
                actual_students_present = $1, venue = $2, topic_taught = $3, 
                learning_outcomes = $4, lecturer_recommendations = $5, updated_at = CURRENT_TIMESTAMP 
             WHERE id = $6 RETURNING *`,
            [actual_students_present, venue, topic_taught, learning_outcomes, lecturer_recommendations, reportId]
        );
        return result[0];
    }

    static async delete(reportId) {
        const [result] = await db.query('DELETE FROM reports WHERE id = $1 RETURNING id', [reportId]);
        return result[0];
    }

    static async getStats() {
        const [stats] = await db.query(`
            SELECT 
                COUNT(*) as total_reports,
                AVG(actual_students_present) as avg_attendance,
                COUNT(DISTINCT course_code) as total_courses,
                COUNT(DISTINCT lecturer_id) as total_lecturers
            FROM reports
        `);
        return stats[0];
    }

    static async search(searchTerm) {
        const [reports] = await db.query(`
            SELECT r.*, u.name as lecturer_name 
            FROM reports r 
            JOIN users u ON r.lecturer_id = u.id 
            WHERE r.course_name ILIKE $1 OR r.course_code ILIKE $1 OR r.topic_taught ILIKE $1 OR u.name ILIKE $1
            ORDER BY r.created_at DESC
        `, [`%${searchTerm}%`]);
        return reports;
    }
}

module.exports = Report;