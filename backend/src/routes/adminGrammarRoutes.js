const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { adminMiddleware } = require('../middleware/adminAuth');
const db = require('../config/database');

router.use(authMiddleware);
router.use(adminMiddleware);

// ============================================
// LẤY DANH SÁCH TOPICS (CÓ SỐ LƯỢNG BÀI TẬP)
// ============================================
router.get('/grammar/topics', async (req, res) => {
    try {
        const { page = 1, limit = 10, search = '' } = req.query;
        const offset = (page - 1) * limit;
        
        // Đếm tổng số topics
        let countQuery = 'SELECT COUNT(*) as total FROM grammar_topics';
        let countParams = [];
        
        if (search) {
            countQuery += ' WHERE title LIKE ? OR description LIKE ?';
            countParams.push(`%${search}%`, `%${search}%`);
        }
        
        const [totalResult] = await db.execute(countQuery, countParams);
        const total = totalResult[0].total;
        
        // Lấy danh sách topics KÈM số lượng bài tập
        let query = `
            SELECT gt.*, 
                   (SELECT COUNT(*) FROM grammar_exercises WHERE topic_id = gt.id) as exercise_count
            FROM grammar_topics gt
        `;
        let queryParams = [];
        
        if (search) {
            query += ' WHERE gt.title LIKE ? OR gt.description LIKE ?';
            queryParams.push(`%${search}%`, `%${search}%`);
        }
        
        query += ' ORDER BY gt.created_at DESC LIMIT ? OFFSET ?';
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
        console.error('Error in GET /admin/grammar/topics:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// ============================================
// CÁC API KHÁC GIỮ NGUYÊN
// ============================================

// Lấy chi tiết topic (kèm bài tập)
router.get('/grammar/topics/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        const [rows] = await db.execute('SELECT * FROM grammar_topics WHERE id = ?', [id]);
        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Topic not found' });
        }
        
        const [exercises] = await db.execute(
            'SELECT id, question, options, correct_answer, explanation FROM grammar_exercises WHERE topic_id = ?',
            [id]
        );
        
        const parsedExercises = exercises.map(ex => ({
            ...ex,
            options: typeof ex.options === 'string' ? JSON.parse(ex.options) : ex.options
        }));
        
        res.json({
            success: true,
            data: {
                ...rows[0],
                exercises: parsedExercises
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Thêm bài tập mới
router.post('/grammar/exercises', async (req, res) => {
    try {
        const { topic_id, question, options, correct_answer, explanation } = req.body;
        
        if (!topic_id || !question || !options || !correct_answer) {
            return res.status(400).json({ success: false, message: 'Thiếu thông tin bắt buộc' });
        }
        
        const [result] = await db.execute(
            `INSERT INTO grammar_exercises (topic_id, question, options, correct_answer, explanation) 
             VALUES (?, ?, ?, ?, ?)`,
            [topic_id, question, JSON.stringify(options), correct_answer, explanation || null]
        );
        
        res.json({ success: true, data: { id: result.insertId } });
    } catch (error) {
        console.error('Create exercise error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// Cập nhật bài tập
router.put('/grammar/exercises/:exerciseId', async (req, res) => {
    try {
        const { exerciseId } = req.params;
        const { question, options, correct_answer, explanation } = req.body;
        
        await db.execute(
            `UPDATE grammar_exercises 
             SET question = ?, options = ?, correct_answer = ?, explanation = ? 
             WHERE id = ?`,
            [question, JSON.stringify(options), correct_answer, explanation || null, exerciseId]
        );
        
        res.json({ success: true, message: 'Exercise updated successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Xóa bài tập
router.delete('/grammar/exercises/:exerciseId', async (req, res) => {
    try {
        const { exerciseId } = req.params;
        
        await db.execute('DELETE FROM grammar_exercises WHERE id = ?', [exerciseId]);
        
        res.json({ success: true, message: 'Exercise deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;