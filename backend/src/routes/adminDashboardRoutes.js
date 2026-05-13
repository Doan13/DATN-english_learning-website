const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { adminMiddleware } = require('../middleware/adminAuth');
const db = require('../config/database');

router.use(authMiddleware);
router.use(adminMiddleware);

// Dashboard thống kê
router.get('/dashboard/stats', async (req, res) => {
    try {
        // Tổng số người dùng
        const [totalUsers] = await db.execute('SELECT COUNT(*) as count FROM users');
        
        // Tổng số flashcards
        const [totalFlashcards] = await db.execute('SELECT COUNT(*) as count FROM flashcards');
        
        // Tổng số bộ từ vựng
        const [totalSets] = await db.execute('SELECT COUNT(*) as count FROM vocabulary_sets');
        
        // Tổng số bài học ngữ pháp
        const [totalGrammar] = await db.execute('SELECT COUNT(*) as count FROM grammar_topics');
        
        // User mới trong tuần
        const [newUsersThisWeek] = await db.execute(
            'SELECT COUNT(*) as count FROM users WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)'
        );
        
        // Flashcard mới trong tuần
        const [newFlashcardsThisWeek] = await db.execute(
            'SELECT COUNT(*) as count FROM flashcards WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)'
        );
        
        res.json({
            success: true,
            data: {
                totalUsers: totalUsers[0].count,
                totalFlashcards: totalFlashcards[0].count,
                totalSets: totalSets[0].count,
                totalGrammar: totalGrammar[0].count,
                newUsersThisWeek: newUsersThisWeek[0].count,
                newFlashcardsThisWeek: newFlashcardsThisWeek[0].count
            }
        });
    } catch (error) {
        console.error('Dashboard stats error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// Thống kê người dùng
router.get('/users/count', async (req, res) => {
    try {
        const [total] = await db.execute('SELECT COUNT(*) as count FROM users');
        const [admin] = await db.execute('SELECT COUNT(*) as count FROM users WHERE role = "admin"');
        const [user] = await db.execute('SELECT COUNT(*) as count FROM users WHERE role = "user"');
        
        res.json({
            success: true,
            data: {
                total: total[0].count,
                admin: admin[0].count,
                user: user[0].count
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Thống kê flashcards
router.get('/flashcards/count', async (req, res) => {
    try {
        const [total] = await db.execute('SELECT COUNT(*) as count FROM flashcards');
        const [byDifficulty] = await db.execute(`
            SELECT difficulty, COUNT(*) as count 
            FROM flashcards 
            GROUP BY difficulty
        `);
        
        res.json({
            success: true,
            data: {
                total: total[0].count,
                byDifficulty
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;