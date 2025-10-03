const db = require('../config/database');

class User {
    static async findByEmail(email) {
        const [users] = await db.query('SELECT * FROM users WHERE email = $1', [email]);
        return users[0];
    }

    static async findById(id) {
        const [users] = await db.query(
            'SELECT id, email, name, role, faculty, stream, created_at FROM users WHERE id = $1', 
            [id]
        );
        return users[0];
    }

    static async create(userData) {
        const { email, passwordHash, name, role, faculty, stream } = userData;
        const [result] = await db.query(
            'INSERT INTO users (email, password_hash, name, role, faculty, stream) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, email, name, role, faculty, stream, created_at',
            [email, passwordHash, name, role, faculty, stream]
        );
        return result[0];
    }

    static async getLecturers() {
        const [users] = await db.query(
            'SELECT id, name, email, faculty, stream FROM users WHERE role = $1 ORDER BY name',
            ['lecturer']
        );
        return users;
    }

    static async getByRole(role) {
        const [users] = await db.query(
            'SELECT id, name, email, faculty, stream FROM users WHERE role = $1 ORDER BY name',
            [role]
        );
        return users;
    }

    static async update(userId, updateData) {
        const { name, faculty, stream } = updateData;
        const [result] = await db.query(
            'UPDATE users SET name = $1, faculty = $2, stream = $3, updated_at = CURRENT_TIMESTAMP WHERE id = $4 RETURNING id, email, name, role, faculty, stream',
            [name, faculty, stream, userId]
        );
        return result[0];
    }

    static async getAll() {
        const [users] = await db.query(
            'SELECT id, email, name, role, faculty, stream, created_at FROM users ORDER BY name'
        );
        return users;
    }
}

module.exports = User;