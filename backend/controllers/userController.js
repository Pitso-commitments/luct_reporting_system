const db = require('../config/database');

// =================== Lecturers ===================
exports.getLecturers = async (req, res) => {
    try {
        const [lecturers] = await db.query(`
            SELECT id, name, email, faculty, stream, created_at
            FROM users 
            WHERE role = 'lecturer' AND faculty = $1
            ORDER BY name
        `, [req.user.faculty]);
        
        res.json(lecturers);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// =================== Users ===================
exports.getUsers = async (req, res) => {
    try {
        const [users] = await db.query(
            'SELECT id, email, name, role, faculty, stream, created_at FROM users ORDER BY name'
        );
        res.json(users);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getUserById = async (req, res) => {
    try {
        const { userId } = req.params;
        const [users] = await db.query(
            'SELECT id, email, name, role, faculty, stream, created_at FROM users WHERE id = $1',
            [userId]
        );
        
        if (users.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }
        
        res.json(users[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.updateUser = async (req, res) => {
    try {
        const { userId } = req.params;
        const { name, faculty, stream } = req.body;
        
        // Check if user exists and has permission to update
        if (req.user.id != userId && req.user.role !== 'pl') {
            return res.status(403).json({ error: 'Access denied' });
        }
        
        const [result] = await db.query(
            'UPDATE users SET name = $1, faculty = $2, stream = $3 WHERE id = $4 RETURNING id, email, name, role, faculty, stream',
            [name, faculty, stream, userId]
        );
        
        if (result.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }
        
        res.json(result[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
