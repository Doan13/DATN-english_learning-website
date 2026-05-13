const db = require('../config/database');
const User = require('../models/User');

class UserRepository {
    async create(userData) {
        const { username, email, passwordHash, avatarUrl } = userData;
        const [result] = await db.execute(
            'INSERT INTO users (username, email, password_hash, avatar_url) VALUES (?, ?, ?, ?)',
            [username, email, passwordHash, avatarUrl || null]
        );
        
        // Tạo settings mặc định cho user
        await db.execute(
            'INSERT INTO user_settings (user_id) VALUES (?)',
            [result.insertId]
        );
        
        // Khởi tạo leaderboard
        await db.execute(
            'INSERT INTO leaderboard (user_id, total_points) VALUES (?, 0)',
            [result.insertId]
        );
        
        return result.insertId;
    }

    async findByEmail(email) {
        const [rows] = await db.execute(
            'SELECT * FROM users WHERE email = ?',
            [email]
        );
        if (rows.length === 0) return null;
        const row = rows[0];
        return new User(row.id, row.username, row.email, row.password_hash, row.avatar_url, row.created_at, row.updated_at);
    }

    async findById(id) {
        const [rows] = await db.execute(
            `SELECT u.*, us.theme, us.language, us.study_streak, l.total_points 
             FROM users u
             LEFT JOIN user_settings us ON u.id = us.user_id
             LEFT JOIN leaderboard l ON u.id = l.user_id
             WHERE u.id = ?`,
            [id]
        );
        return rows[0] || null;
    }

    async updateUser(id, updateData) {
        const { username, avatarUrl } = updateData;
        const [result] = await db.execute(
            'UPDATE users SET username = COALESCE(?, username), avatar_url = COALESCE(?, avatar_url) WHERE id = ?',
            [username, avatarUrl, id]
        );
        return result.affectedRows > 0;
    }
}

module.exports = new UserRepository();