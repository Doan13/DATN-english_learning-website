const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const db = require('../config/database');

// Tất cả routes đều cần xác thực
router.use(authMiddleware);

// ============================================
// 1. LẤY ĐIỂM CỦA NGƯỜI DÙNG
// ============================================
// GET /api/gamification/points
router.get('/points', async (req, res) => {
    try {
        const userId = req.user.userId;
        
        const [leaderboard] = await db.execute(
            'SELECT total_points, weekly_points, monthly_points FROM leaderboard WHERE user_id = ?',
            [userId]
        );
        
        if (leaderboard.length === 0) {
            return res.json({ 
                success: true, 
                data: { total_points: 0, weekly_points: 0, monthly_points: 0 } 
            });
        }
        
        res.json({ success: true, data: leaderboard[0] });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ============================================
// 2. LẤY DANH SÁCH THÀNH TÍCH
// ============================================
// GET /api/gamification/achievements
router.get('/achievements', async (req, res) => {
    try {
        const userId = req.user.userId;
        
        // Lấy tất cả thành tích
        const [allAchievements] = await db.execute(
            'SELECT * FROM achievements ORDER BY required_count ASC'
        );
        
        // Lấy thành tích user đã đạt được
        const [userAchievements] = await db.execute(
            'SELECT achievement_id FROM user_achievements WHERE user_id = ?',
            [userId]
        );
        
        const userAchievementIds = new Set(userAchievements.map(ua => ua.achievement_id));
        
        // Gắn trạng thái đã đạt được hay chưa
        const achievementsWithStatus = allAchievements.map(ach => ({
            ...ach,
            earned: userAchievementIds.has(ach.id)
        }));
        
        res.json({ success: true, data: achievementsWithStatus });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ============================================
// 3. LẤY BẢNG XẾP HẠNG
// ============================================
// GET /api/gamification/leaderboard
router.get('/leaderboard', async (req, res) => {
    try {
        const { type = 'weekly', limit = 10 } = req.query;
        
        let orderBy = 'weekly_points';
        if (type === 'monthly') orderBy = 'monthly_points';
        if (type === 'all_time') orderBy = 'total_points';
        
        const [leaderboard] = await db.execute(
            `SELECT u.id, u.username, u.avatar_url, l.${orderBy} as points, l.games_played, l.quizzes_completed
             FROM leaderboard l
             JOIN users u ON l.user_id = u.id
             ORDER BY l.${orderBy} DESC
             LIMIT ?`,
            [parseInt(limit)]
        );
        
        // Thêm thứ hạng
        const rankedLeaderboard = leaderboard.map((item, index) => ({
            ...item,
            rank: index + 1
        }));
        
        res.json({ success: true, data: rankedLeaderboard });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ============================================
// 4. CẬP NHẬT ĐIỂM (KHI HOÀN THÀNH HÀNH ĐỘNG)
// ============================================
// POST /api/gamification/add-points
router.post('/add-points', async (req, res) => {
    try {
        const userId = req.user.userId;
        const { action, points } = req.body;
        
        // Cập nhật leaderboard
        await db.execute(
            `UPDATE leaderboard 
             SET total_points = total_points + ?,
                 weekly_points = weekly_points + ?,
                 monthly_points = monthly_points + ?
             WHERE user_id = ?`,
            [points, points, points, userId]
        );
        
        // Ghi log hoạt động
        await db.execute(
            'INSERT INTO user_activities (user_id, activity_type, points_earned) VALUES (?, ?, ?)',
            [userId, action, points]
        );
        
        // Kiểm tra thành tích
        await checkAchievements(userId);
        
        res.json({ success: true, message: 'Points added successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ============================================
// 5. HÀM KIỂM TRA THÀNH TÍCH
// ============================================
async function checkAchievements(userId) {
    // Lấy thống kê của user
    const [stats] = await db.execute(
        `SELECT 
            (SELECT COUNT(*) FROM flashcards f 
             JOIN vocabulary_sets vs ON f.set_id = vs.id 
             WHERE vs.user_id = ?) as total_flashcards,
            (SELECT study_streak FROM user_settings WHERE user_id = ?) as study_streak,
            (SELECT COUNT(*) FROM user_quiz_results WHERE user_id = ? AND score = total_questions) as perfect_quizzes,
            (SELECT weekly_points FROM leaderboard WHERE user_id = ?) as weekly_points
         FROM DUAL`,
        [userId, userId, userId, userId]
    );
    
    const userStats = stats[0];
    
    // Kiểm tra từng thành tích
    // Achievement 1: Người mới bắt đầu (hoàn thành bài học đầu tiên)
    if (userStats.total_flashcards >= 1) {
        await earnAchievement(userId, 1);
    }
    
    // Achievement 2: Chăm chỉ (học 7 ngày liên tiếp)
    if (userStats.study_streak >= 7) {
        await earnAchievement(userId, 2);
    }
    
    // Achievement 3: Bậc thầy từ vựng (tạo 100 flashcards)
    if (userStats.total_flashcards >= 100) {
        await earnAchievement(userId, 3);
    }
    
    // Achievement 4: Vua quiz (đạt 10/10)
    if (userStats.perfect_quizzes >= 1) {
        await earnAchievement(userId, 4);
    }
    
    // Achievement 5: Nhà vô địch (top 1 bảng xếp hạng)
    if (userStats.weekly_points > 0) {
        const [rank] = await db.execute(
            'SELECT COUNT(*) + 1 as rank FROM leaderboard WHERE weekly_points > (SELECT weekly_points FROM leaderboard WHERE user_id = ?)',
            [userId]
        );
        if (rank[0].rank === 1) {
            await earnAchievement(userId, 5);
        }
    }
}

async function earnAchievement(userId, achievementId) {
    await db.execute(
        `INSERT IGNORE INTO user_achievements (user_id, achievement_id, earned_at) 
         VALUES (?, ?, NOW())`,
        [userId, achievementId]
    );
}

module.exports = router;