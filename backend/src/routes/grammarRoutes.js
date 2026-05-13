const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const db = require('../config/database');

router.use(authMiddleware);

// ============================================
// 1. LẤY DANH SÁCH CHỦ ĐỀ NGỮ PHÁP
// ============================================
// Lấy danh sách topics (có kèm số lượng bài tập)
router.get('/topics', async (req, res) => {
    try {
        const { level = 'all' } = req.query;
        const userId = req.user.userId;
        
        let query = `
            SELECT gt.*, 
                   (SELECT COUNT(*) FROM grammar_exercises WHERE topic_id = gt.id) as exercise_count
            FROM grammar_topics gt
        `;
        const params = [];
        
        if (level !== 'all') {
            query += ` WHERE gt.level = ?`;
            params.push(level);
        }
        
        query += ` ORDER BY gt.created_at DESC`;
        
        const [rows] = await db.execute(query, params);
        
        // Lấy progress nếu cần
        const [progressRows] = await db.execute(
            'SELECT topic_id, completed, score FROM user_grammar_progress WHERE user_id = ?',
            [userId]
        );
        
        const progressMap = {};
        progressRows.forEach(p => {
            progressMap[p.topic_id] = { completed: p.completed === 1, score: p.score };
        });
        
        const formattedRows = rows.map(row => ({
            id: row.id,
            title: row.title,
            level: row.level,
            description: row.description,
            featured_image: row.featured_image,
            created_at: row.created_at,
            exercise_count: row.exercise_count || 0,  // ← THÊM SỐ LƯỢNG BÀI TẬP
            progress: progressMap[row.id] || { completed: false, score: 0 }
        }));
        
        res.json({ success: true, data: formattedRows });
    } catch (error) {
        console.error('Error in GET /grammar/topics:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// ============================================
// 2. LẤY CHI TIẾT CHỦ ĐỀ
// ============================================
router.get('/topics/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.userId;
        
        const [rows] = await db.execute(
            'SELECT * FROM grammar_topics WHERE id = ?',
            [id]
        );
        
        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Topic not found' });
        }
        
        const topic = rows[0];
        
        // Lấy bài tập
        const [exercises] = await db.execute(
            'SELECT * FROM grammar_exercises WHERE topic_id = ?',
            [id]
        );
        
        // Parse JSON options
        const parsedExercises = exercises.map(ex => ({
            ...ex,
            options: JSON.parse(ex.options || '[]')
        }));
        
        // Lấy progress
        const [progressRows] = await db.execute(
            'SELECT completed, score FROM user_grammar_progress WHERE user_id = ? AND topic_id = ?',
            [userId, id]
        );
        
        const progress = progressRows.length > 0 ? {
            completed: progressRows[0].completed === 1,
            score: progressRows[0].score
        } : { completed: false, score: 0 };
        
        res.json({
            success: true,
            data: {
                ...topic,
                exercises: parsedExercises,
                progress
            }
        });
    } catch (error) {
        console.error('Error in GET /grammar/topics/:id:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// ============================================
// 3. NỘP BÀI TẬP
// ============================================
router.post('/topics/:id/submit', async (req, res) => {
    try {
        const { id } = req.params;
        const { answers } = req.body;
        const userId = req.user.userId;
        
        const [exercises] = await db.execute(
            'SELECT id, correct_answer FROM grammar_exercises WHERE topic_id = ?',
            [id]
        );
        
        let correctCount = 0;
        
        for (const ex of exercises) {
            const userAnswer = answers[ex.id];
            if (userAnswer && userAnswer === ex.correct_answer) {
                correctCount++;
            }
        }
        
        const totalQuestions = exercises.length;
        const score = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
        const completed = score >= 80;
        
        await db.execute(
            `INSERT INTO user_grammar_progress (user_id, topic_id, completed, score, last_studied) 
             VALUES (?, ?, ?, ?, CURDATE()) 
             ON DUPLICATE KEY UPDATE 
             completed = VALUES(completed), 
             score = VALUES(score), 
             last_studied = VALUES(last_studied)`,
            [userId, id, completed, score]
        );
        
        res.json({
            success: true,
            data: {
                correctCount,
                totalQuestions,
                score,
                completed
            }
        });
    } catch (error) {
        console.error('Error in POST /grammar/topics/:id/submit:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// ============================================
// 4. THỐNG KÊ
// ============================================
router.get('/statistics', async (req, res) => {
    try {
        const userId = req.user.userId;
        
        const [totalTopics] = await db.execute('SELECT COUNT(*) as count FROM grammar_topics');
        
        const [completedTopics] = await db.execute(
            'SELECT COUNT(*) as count FROM user_grammar_progress WHERE user_id = ? AND completed = 1',
            [userId]
        );
        
        const [avgScore] = await db.execute(
            'SELECT AVG(score) as avg FROM user_grammar_progress WHERE user_id = ?',
            [userId]
        );
        
        const total = totalTopics[0]?.count || 0;
        const completed = completedTopics[0]?.count || 0;
        
        res.json({
            success: true,
            data: {
                totalTopics: total,
                completedTopics: completed,
                averageScore: Math.round(avgScore[0]?.avg || 0),
                progress: total > 0 ? Math.round((completed / total) * 100) : 0
            }
        });
    } catch (error) {
        console.error('Error in GET /grammar/statistics:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;