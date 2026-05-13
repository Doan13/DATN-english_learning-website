const express = require('express');
const authMiddleware = require('../middleware/auth');
const db = require('../config/database');

const router = express.Router();
router.use(authMiddleware);

// Lấy danh sách bộ từ vựng của user
router.get('/my-sets', async (req, res) => {
    try {
        const [rows] = await db.execute(
            `SELECT vs.*, COUNT(f.id) as flashcard_count 
             FROM vocabulary_sets vs
             LEFT JOIN flashcards f ON vs.id = f.set_id
             WHERE vs.user_id = ?
             GROUP BY vs.id
             ORDER BY vs.created_at DESC`,
            [req.user.userId]
        );
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Lấy bộ từ vựng công khai
router.get('/public', async (req, res) => {
    try {
        const [rows] = await db.execute(
            `SELECT vs.*, u.username, COUNT(f.id) as flashcard_count 
             FROM vocabulary_sets vs
             JOIN users u ON vs.user_id = u.id
             LEFT JOIN flashcards f ON vs.id = f.set_id
             WHERE vs.is_public = true
             GROUP BY vs.id
             ORDER BY vs.created_at DESC`
        );
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Tạo bộ từ vựng mới
router.post('/', async (req, res) => {
    try {
        const { name, description, isPublic, imageCover } = req.body;
        
        if (!name) {
            return res.status(400).json({ success: false, message: 'Name is required' });
        }
        
        const [result] = await db.execute(
            'INSERT INTO vocabulary_sets (user_id, name, description, is_public, image_cover) VALUES (?, ?, ?, ?, ?)',
            [req.user.userId, name, description || null, isPublic || false, imageCover || null]
        );
        
        res.json({ success: true, data: { id: result.insertId, name, description, isPublic } });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Cập nhật bộ từ vựng
router.put('/:id', async (req, res) => {
    try {
        const { name, description, isPublic } = req.body;
        const [result] = await db.execute(
            'UPDATE vocabulary_sets SET name = COALESCE(?, name), description = COALESCE(?, description), is_public = COALESCE(?, is_public) WHERE id = ? AND user_id = ?',
            [name, description, isPublic, req.params.id, req.user.userId]
        );
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Set not found or unauthorized' });
        }
        
        res.json({ success: true, data: result.affectedRows > 0 });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Xóa bộ từ vựng
router.delete('/:id', async (req, res) => {
    try {
        const [result] = await db.execute(
            'DELETE FROM vocabulary_sets WHERE id = ? AND user_id = ?',
            [req.params.id, req.user.userId]
        );
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Set not found or unauthorized' });
        }
        
        res.json({ success: true, data: result.affectedRows > 0 });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;