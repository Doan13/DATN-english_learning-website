const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { adminMiddleware } = require('../middleware/adminAuth');
const db = require('../config/database');

router.use(authMiddleware);
router.use(adminMiddleware);

// ============================================
// 1. LẤY DANH SÁCH FLASHCARDS THEO SET ID
// ============================================
router.get('/flashcards', async (req, res) => {
    try {
        const { setId, page = 1, limit = 100 } = req.query;
        const offset = (page - 1) * limit;
        
        let query = `
            SELECT f.*, vs.name as set_name
            FROM flashcards f
            JOIN vocabulary_sets vs ON f.set_id = vs.id
            WHERE 1=1
        `;
        const params = [];
        
        if (setId) {
            query += ' AND f.set_id = ?';
            params.push(setId);
        }
        
        query += ' ORDER BY f.id LIMIT ? OFFSET ?';
        params.push(parseInt(limit), offset);
        
        const [flashcards] = await db.execute(query, params);
        
        // Đếm tổng số
        let countQuery = 'SELECT COUNT(*) as total FROM flashcards';
        let countParams = [];
        if (setId) {
            countQuery += ' WHERE set_id = ?';
            countParams.push(setId);
        }
        const [total] = await db.execute(countQuery, countParams);
        
        res.json({
            success: true,
            data: flashcards,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total: total[0].total,
                totalPages: Math.ceil(total[0].total / limit)
            }
        });
    } catch (error) {
        console.error('Error in GET /admin/flashcards:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// ============================================
// 2. THÊM FLASHCARD MỚI
// ============================================
router.post('/flashcards', async (req, res) => {
    try {
        const { set_id, term, definition, example_sentence, difficulty, image_url, audio_url } = req.body;
        
        if (!set_id || !term || !definition) {
            return res.status(400).json({ 
                success: false, 
                message: 'Thiếu thông tin bắt buộc' 
            });
        }
        
        const [result] = await db.execute(
            `INSERT INTO flashcards (set_id, term, definition, example_sentence, difficulty, image_url, audio_url) 
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [set_id, term, definition, example_sentence || null, difficulty || 'medium', image_url || null, audio_url || null]
        );
        
        res.json({ success: true, data: { id: result.insertId } });
    } catch (error) {
        console.error('Error in POST /admin/flashcards:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// ============================================
// 3. CẬP NHẬT FLASHCARD
// ============================================
router.put('/flashcards/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { term, definition, example_sentence, difficulty, image_url, audio_url } = req.body;
        
        await db.execute(
            `UPDATE flashcards 
             SET term = COALESCE(?, term),
                 definition = COALESCE(?, definition),
                 example_sentence = COALESCE(?, example_sentence),
                 difficulty = COALESCE(?, difficulty),
                 image_url = COALESCE(?, image_url),
                 audio_url = COALESCE(?, audio_url)
             WHERE id = ?`,
            [term, definition, example_sentence, difficulty, image_url, audio_url, id]
        );
        
        res.json({ success: true, message: 'Flashcard updated successfully' });
    } catch (error) {
        console.error('Error in PUT /admin/flashcards/:id:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// ============================================
// 4. XÓA FLASHCARD
// ============================================
router.delete('/flashcards/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        await db.execute('DELETE FROM flashcards WHERE id = ?', [id]);
        
        res.json({ success: true, message: 'Flashcard deleted successfully' });
    } catch (error) {
        console.error('Error in DELETE /admin/flashcards/:id:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;