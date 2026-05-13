const db = require('../config/database');

class ProgressRepository {
    async getOrCreateProgress(userId, flashcardId) {
        let [rows] = await db.execute(
            'SELECT * FROM user_flashcard_progress WHERE user_id = ? AND flashcard_id = ?',
            [userId, flashcardId]
        );
        
        if (rows.length === 0) {
            const today = new Date().toISOString().split('T')[0];
            await db.execute(
                `INSERT INTO user_flashcard_progress 
                 (user_id, flashcard_id, ease_factor, interval_days, repetitions, next_review_date) 
                 VALUES (?, ?, 2.5, 1, 0, ?)`,
                [userId, flashcardId, today]
            );
            [rows] = await db.execute(
                'SELECT * FROM user_flashcard_progress WHERE user_id = ? AND flashcard_id = ?',
                [userId, flashcardId]
            );
        }
        
        return rows[0];
    }

    // Thuật toán SM-2 cho spaced repetition
    async updateProgress(userId, flashcardId, quality) {
        const progress = await this.getOrCreateProgress(userId, flashcardId);
        
        let { ease_factor, interval_days, repetitions } = progress;
        
        // Cập nhật theo quality (0-5)
        if (quality >= 3) {
            if (repetitions === 0) {
                interval_days = 1;
            } else if (repetitions === 1) {
                interval_days = 6;
            } else {
                interval_days = Math.round(interval_days * ease_factor);
            }
            repetitions += 1;
            
            // Cập nhật số lần đúng
            await db.execute(
                'UPDATE user_flashcard_progress SET correct_count = correct_count + 1 WHERE user_id = ? AND flashcard_id = ?',
                [userId, flashcardId]
            );
        } else {
            repetitions = 0;
            interval_days = 1;
            
            // Cập nhật số lần sai
            await db.execute(
                'UPDATE user_flashcard_progress SET wrong_count = wrong_count + 1 WHERE user_id = ? AND flashcard_id = ?',
                [userId, flashcardId]
            );
        }
        
        // Cập nhật ease factor
        ease_factor = ease_factor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
        if (ease_factor < 1.3) ease_factor = 1.3;
        
        const nextReviewDate = new Date();
        nextReviewDate.setDate(nextReviewDate.getDate() + interval_days);
        const nextReviewDateStr = nextReviewDate.toISOString().split('T')[0];
        const today = new Date().toISOString().split('T')[0];
        
        await db.execute(
            `UPDATE user_flashcard_progress 
             SET ease_factor = ?, 
                 interval_days = ?, 
                 repetitions = ?, 
                 next_review_date = ?, 
                 last_reviewed = ?,
                 updated_at = NOW()
             WHERE user_id = ? AND flashcard_id = ?`,
            [ease_factor, interval_days, repetitions, nextReviewDateStr, today, userId, flashcardId]
        );
        
        return { ease_factor, interval_days, repetitions, nextReviewDate: nextReviewDateStr };
    }

    async getDueFlashcards(userId, limit = 30) {
        const today = new Date().toISOString().split('T')[0];
        const [rows] = await db.execute(
            `SELECT f.*, vs.name as set_name, p.next_review_date, p.repetitions
             FROM flashcards f
             JOIN user_flashcard_progress p ON f.id = p.flashcard_id
             JOIN vocabulary_sets vs ON f.set_id = vs.id
             WHERE p.user_id = ? AND p.next_review_date <= ?
             ORDER BY p.next_review_date ASC, p.ease_factor ASC
             LIMIT ?`,
            [userId, today, limit]
        );
        return rows;
    }

    async getStatistics(userId) {
        const [rows] = await db.execute(
            `SELECT 
                COUNT(DISTINCT flashcard_id) as total_learned,
                SUM(correct_count) as total_correct,
                SUM(wrong_count) as total_wrong,
                AVG(ease_factor) as avg_ease_factor,
                COUNT(CASE WHEN next_review_date <= CURDATE() THEN 1 END) as due_count
             FROM user_flashcard_progress
             WHERE user_id = ?`,
            [userId]
        );
        return rows[0];
    }
}

module.exports = new ProgressRepository();