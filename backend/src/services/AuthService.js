const db = require('../config/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

class AuthService {
    async register(username, email, password) {
        const [existingUser] = await db.execute(
            'SELECT id FROM users WHERE email = ?',
            [email]
        );
        
        if (existingUser.length > 0) {
            throw new Error('Email already exists');
        }
        
        const passwordHash = await bcrypt.hash(password, 10);
        
        const [result] = await db.execute(
            'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
            [username, email, passwordHash]
        );
        
        const userId = result.insertId;
        const token = this.generateToken(userId, email);
        
        return { userId, username, email, token };
    }

    async login(email, password) {
        const [users] = await db.execute(
            'SELECT id, username, email, password_hash FROM users WHERE email = ?',
            [email]
        );
        
        if (users.length === 0) {
            throw new Error('Invalid email or password');
        }
        
        const user = users[0];
        const isValidPassword = await bcrypt.compare(password, user.password_hash);
        
        if (!isValidPassword) {
            throw new Error('Invalid email or password');
        }
        
        const token = this.generateToken(user.id, user.email);
        
        return { 
            userId: user.id, 
            username: user.username, 
            email: user.email,
            token 
        };
    }

    generateToken(userId, email) {
        return jwt.sign(
            { userId, email },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );
    }

    verifyToken(token) {
        try {
            return jwt.verify(token, process.env.JWT_SECRET);
        } catch (error) {
            return null;
        }
    }
}

module.exports = new AuthService();