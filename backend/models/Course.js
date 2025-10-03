const db = require('../config/database');

class Course {
    static async create(courseData) {
        const { course_code, course_name, faculty, stream, total_registered_students, assigned_lecturer_id, program_leader_id } = courseData;
        const [result] = await db.query(
            `INSERT INTO courses (course_code, course_name, faculty, stream, total_registered_students, assigned_lecturer_id, program_leader_id) 
             VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
            [course_code, course_name, faculty, stream, total_registered_students, assigned_lecturer_id, program_leader_id]
        );
        return result[0];
    }

    static async findByLecturer(lecturerId) {
        const [courses] = await db.query(
            'SELECT * FROM courses WHERE assigned_lecturer_id = $1 ORDER BY course_name',
            [lecturerId]
        );
        return courses;
    }

    static async findByStream(stream) {
        const [courses] = await db.query(
            'SELECT c.*, u.name as lecturer_name FROM courses c LEFT JOIN users u ON c.assigned_lecturer_id = u.id WHERE c.stream = $1 ORDER BY c.course_name',
            [stream]
        );
        return courses;
    }

    static async findAll() {
        const [courses] = await db.query(`
            SELECT c.*, u.name as lecturer_name 
            FROM courses c 
            LEFT JOIN users u ON c.assigned_lecturer_id = u.id 
            ORDER BY c.course_name
        `);
        return courses;
    }

    static async assignLecturer(courseId, lecturerId) {
        const [result] = await db.query(
            'UPDATE courses SET assigned_lecturer_id = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
            [lecturerId, courseId]
        );
        return result[0];
    }

    static async findByStudent(studentId) {
        const [courses] = await db.query(`
            SELECT c.* FROM courses c 
            JOIN enrollments e ON c.id = e.course_id 
            WHERE e.student_id = $1
        `, [studentId]);
        return courses;
    }

    static async findById(courseId) {
        const [courses] = await db.query(`
            SELECT c.*, u.name as lecturer_name 
            FROM courses c 
            LEFT JOIN users u ON c.assigned_lecturer_id = u.id 
            WHERE c.id = $1
        `, [courseId]);
        return courses[0];
    }

    static async update(courseId, updateData) {
        const { course_name, faculty, stream, total_registered_students } = updateData;
        const [result] = await db.query(
            'UPDATE courses SET course_name = $1, faculty = $2, stream = $3, total_registered_students = $4, updated_at = CURRENT_TIMESTAMP WHERE id = $5 RETURNING *',
            [course_name, faculty, stream, total_registered_students, courseId]
        );
        return result[0];
    }

    static async delete(courseId) {
        const [result] = await db.query('DELETE FROM courses WHERE id = $1 RETURNING id', [courseId]);
        return result[0];
    }

    static async findByCode(courseCode) {
        const [courses] = await db.query('SELECT * FROM courses WHERE course_code = $1', [courseCode]);
        return courses[0];
    }

    static async getCourseStats() {
        const [stats] = await db.query(`
            SELECT 
                COUNT(*) as total_courses,
                COUNT(DISTINCT stream) as total_streams,
                SUM(total_registered_students) as total_students,
                AVG(total_registered_students) as avg_students_per_course
            FROM courses
        `);
        return stats[0];
    }
}

module.exports = Course;