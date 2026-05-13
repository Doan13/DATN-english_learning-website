const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { adminMiddleware } = require('../middleware/adminAuth');
const db = require('../config/database');

router.use(authMiddleware);
router.use(adminMiddleware);

// ============================================
// LẤY DANH SÁCH BỘ TỪ VỰNG (CÓ PHÂN TRANG)
// ============================================
router.get('/vocabulary-sets', async (req, res) => {
    try {
        const { page = 1, limit = 10, search = '' } = req.query;
        const offset = (page - 1) * limit;
        
        // Đếm tổng số
        let countQuery = 'SELECT COUNT(*) as total FROM vocabulary_sets';
        let countParams = [];
        
        if (search) {
            countQuery += ' WHERE name LIKE ? OR description LIKE ?';
            countParams.push(`%${search}%`, `%${search}%`);
        }
        
        const [totalResult] = await db.execute(countQuery, countParams);
        const total = totalResult[0].total;
        
        // Lấy danh sách kèm thông tin người tạo và số lượng flashcards
        let query = `
            SELECT vs.*, 
                   u.username as owner_name,
                   (SELECT COUNT(*) FROM flashcards WHERE set_id = vs.id) as flashcard_count
            FROM vocabulary_sets vs
            JOIN users u ON vs.user_id = u.id
        `;
        let queryParams = [];
        
        if (search) {
            query += ' WHERE vs.name LIKE ? OR vs.description LIKE ?';
            queryParams.push(`%${search}%`, `%${search}%`);
        }
        
        query += ' ORDER BY vs.created_at DESC LIMIT ? OFFSET ?';
        queryParams.push(parseInt(limit), offset);
        
        const [rows] = await db.execute(query, queryParams);
        
        res.json({
            success: true,
            data: rows,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total: total,
                totalPages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error('Error in GET /admin/vocabulary-sets:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// ============================================
// LẤY CHI TIẾT MỘT BỘ TỪ VỰNG
// ============================================
router.get('/vocabulary-sets/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        const [rows] = await db.execute(
            `SELECT vs.*, u.username as owner_name,
                    (SELECT COUNT(*) FROM flashcards WHERE set_id = vs.id) as flashcard_count
             FROM vocabulary_sets vs
             JOIN users u ON vs.user_id = u.id
             WHERE vs.id = ?`,
            [id]
        );
        
        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Vocabulary set not found' });
        }
        
        res.json({ success: true, data: rows[0] });
    } catch (error) {
        console.error('Error in GET /admin/vocabulary-sets/:id:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// ============================================
// TẠO BỘ TỪ VỰNG MỚI
// ============================================
router.post('/vocabulary-sets', async (req, res) => {
    try {
        const { name, description, is_public } = req.body;
        const userId = req.user.userId;
        
        if (!name) {
            return res.status(400).json({ success: false, message: 'Name is required' });
        }
        
        const [result] = await db.execute(
            `INSERT INTO vocabulary_sets (user_id, name, description, is_public) 
             VALUES (?, ?, ?, ?)`,
            [userId, name, description || null, is_public ? 1 : 0]
        );
        
        res.json({ success: true, data: { id: result.insertId } });
    } catch (error) {
        console.error('Error in POST /admin/vocabulary-sets:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// ============================================
// CẬP NHẬT BỘ TỪ VỰNG
// ============================================
router.put('/vocabulary-sets/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, is_public } = req.body;
        
        const [result] = await db.execute(
            `UPDATE vocabulary_sets 
             SET name = COALESCE(?, name),
                 description = COALESCE(?, description),
                 is_public = COALESCE(?, is_public)
             WHERE id = ?`,
            [name, description, is_public, id]
        );
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Vocabulary set not found' });
        }
        
        res.json({ success: true, message: 'Updated successfully' });
    } catch (error) {
        console.error('Error in PUT /admin/vocabulary-sets/:id:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// ============================================
// XÓA BỘ TỪ VỰNG
// ============================================
router.delete('/vocabulary-sets/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        const [result] = await db.execute('DELETE FROM vocabulary_sets WHERE id = ?', [id]);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Vocabulary set not found' });
        }
        
        res.json({ success: true, message: 'Deleted successfully' });
    } catch (error) {
        console.error('Error in DELETE /admin/vocabulary-sets/:id:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;