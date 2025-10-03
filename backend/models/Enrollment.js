const db = require('../config/database');

class Enrollment {
    static async enrollStudent(studentId, courseId) {
        const [result] = await db.query(
            'INSERT INTO enrollments (student_id, course_id) VALUES ($1, $2) RETURNING *',
            [studentId, courseId]
        );
        return result[0];
    }

    static async isEnrolled(studentId, courseId) {
        const [enrollments] = await db.query(
            'SELECT * FROM enrollments WHERE student_id = $1 AND course_id = $2',
            [studentId, courseId]
        );
        return enrollments.length > 0;
    }

    static async getStudentCourses(studentId) {
        const [courses] = await db.query(`
            SELECT c.* FROM courses c 
            JOIN enrollments e ON c.id = e.course_id 
            WHERE e.student_id = $1
        `, [studentId]);
        return courses;
    }
}

module.exports = Enrollment;