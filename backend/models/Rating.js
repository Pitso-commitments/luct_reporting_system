const db = require('../config/database');

class Rating {
    static async create(ratingData) {
        const { report_id, student_id, rating, comment } = ratingData;
        
        // Check if student already rated this report
        const [existing] = await db.query(
            'SELECT id FROM ratings WHERE report_id = $1 AND student_id = $2',
            [report_id, student_id]
        );

        if (existing.length > 0) {
            throw new Error('You have already rated this report');
        }

        const [result] = await db.query(
            'INSERT INTO ratings (report_id, student_id, rating, comment) VALUES ($1, $2, $3, $4) RETURNING *',
            [report_id, student_id, rating, comment]
        );
        return result[0];
    }

    static async findByReport(reportId) {
        const [ratings] = await db.query(`
            SELECT r.*, u.name as student_name 
            FROM ratings r 
            JOIN users u ON r.student_id = u.id 
            WHERE r.report_id = $1
            ORDER BY r.created_at DESC
        `, [reportId]);
        return ratings;
    }

    static async getAverageRating(reportId) {
        const [result] = await db.query(
            'SELECT AVG(rating) as average_rating, COUNT(*) as total_ratings FROM ratings WHERE report_id = $1',
            [reportId]
        );
        return result[0];
    }

    static async getRatingsByLecturer(lecturerId) {
        const [ratings] = await db.query(`
            SELECT rt.*, r.course_name, r.course_code, u.name as student_name
            FROM ratings rt
            JOIN reports r ON rt.report_id = r.id
            JOIN users u ON rt.student_id = u.id
            WHERE r.lecturer_id = $1
            ORDER BY rt.created_at DESC
        `, [lecturerId]);
        return ratings;
    }

    static async getRecentRatings(limit = 10) {
        const [ratings] = await db.query(`
            SELECT rt.*, r.course_name, r.course_code, u.name as student_name, r.lecturer_name
            FROM ratings rt
            JOIN reports r ON rt.report_id = r.id
            JOIN users u ON rt.student_id = u.id
            ORDER BY rt.created_at DESC
            LIMIT $1
        `, [limit]);
        return ratings;
    }

    static async update(ratingId, updateData) {
        const { rating, comment } = updateData;
        const [result] = await db.query(
            'UPDATE ratings SET rating = $1, comment = $2 WHERE id = $3 RETURNING *',
            [rating, comment, ratingId]
        );
        return result[0];
    }

    static async delete(ratingId) {
        const [result] = await db.query('DELETE FROM ratings WHERE id = $1 RETURNING id', [ratingId]);
        return result[0];
    }

    static async getRatingStats() {
        const [stats] = await db.query(`
            SELECT 
                COUNT(*) as total_ratings,
                AVG(rating) as average_rating,
                COUNT(DISTINCT report_id) as rated_reports,
                COUNT(DISTINCT student_id) as rating_students
            FROM ratings
        `);
        return stats[0];
    }
}

module.exports = Rating;