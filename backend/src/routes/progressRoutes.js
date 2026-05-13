const express = require('express');
const authMiddleware = require('../middleware/auth');
const progressRepository = require('../repositories/ProgressRepository');

const router = express.Router();
router.use(authMiddleware);

// Lấy thống kê tiến độ
router.get('/statistics', async (req, res) => {
    try {
        const stats = await progressRepository.getStatistics(req.user.userId);
        res.json({ success: true, data: stats });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Lấy lịch sử hoạt động
router.get('/activity', async (req, res) => {
    try {
        const [rows] = await db.execute(
            `SELECT DATE(created_at) as date, COUNT(*) as count 
             FROM user_flashcard_progress 
             WHERE user_id = ? AND last_reviewed IS NOT NULL
             GROUP BY DATE(created_at)
             ORDER BY date DESC
             LIMIT 30`,
            [req.user.userId]
        );
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;