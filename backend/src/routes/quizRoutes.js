const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const db = require('../config/database');

router.use(authMiddleware);

// ============================================
// CÁC ROUTE CỤ THỂ (ĐẶT TRƯỚC ĐỂ TRÁNH XUNG ĐỘT)
// ============================================

// 1. LẤY DANH SÁCH QUIZ CỦA MỘT BỘ TỪ VỰNG
// GET /api/quizzes/set/:setId
router.get('/set/:setId', async (req, res) => {
    try {
        const { setId } = req.params;
        const userId = req.user.userId;

        const [set] = await db.execute(
            'SELECT * FROM vocabulary_sets WHERE id = ?',
            [setId]
        );

        if (set.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Vocabulary set not found' 
            });
        }

        if (set[0].user_id !== userId && !set[0].is_public) {
            return res.status(403).json({ 
                success: false, 
                message: 'Access denied' 
            });
        }

        const [quizzes] = await db.execute(
            `SELECT q.*, COUNT(qq.id) as question_count 
             FROM quizzes q
             LEFT JOIN quiz_questions qq ON q.id = qq.quiz_id
             WHERE q.set_id = ?
             GROUP BY q.id
             ORDER BY q.created_at DESC`,
            [setId]
        );

        res.json({ success: true, data: quizzes });
    } catch (error) {
        console.error('Error getting quizzes by set:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// 2. LẤY LỊCH SỬ LÀM QUIZ CỦA NGƯỜI DÙNG
// GET /api/quizzes/history
router.get('/history', async (req, res) => {
    try {
        const userId = req.user.userId;
        const { limit = 20 } = req.query;

        const [history] = await db.execute(
            `SELECT qr.*, q.title, vs.name as set_name
             FROM user_quiz_results qr
             JOIN quizzes q ON qr.quiz_id = q.id
             JOIN vocabulary_sets vs ON q.set_id = vs.id
             WHERE qr.user_id = ?
             ORDER BY qr.completed_at DESC
             LIMIT ?`,
            [userId, parseInt(limit)]
        );

        res.json({ success: true, data: history });
    } catch (error) {
        console.error('Error getting quiz history:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// 3. LẤY THỐNG KÊ QUIZ
// GET /api/quizzes/statistics
router.get('/statistics', async (req, res) => {
    try {
        const userId = req.user.userId;

        const [stats] = await db.execute(
            `SELECT 
                COUNT(*) as total_quizzes_taken,
                COALESCE(SUM(score), 0) as total_score,
                COALESCE(SUM(total_questions), 0) as total_questions,
                COALESCE(AVG(score), 0) as average_score,
                COALESCE(MAX(score), 0) as highest_score,
                COALESCE(MIN(score), 0) as lowest_score,
                SUM(CASE WHEN score = total_questions THEN 1 ELSE 0 END) as perfect_scores
             FROM user_quiz_results
             WHERE user_id = ?`,
            [userId]
        );

        res.json({ success: true, data: stats[0] });
    } catch (error) {
        console.error('Error getting quiz statistics:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// ============================================
// CÁC ROUTE CÓ THAM SỐ (ĐẶT SAU)
// ============================================

// 4. TẠO QUIZ MỚI TỪ BỘ TỪ VỰNG
// POST /api/quizzes/generate/:setId
router.post('/generate/:setId', async (req, res) => {
    try {
        const { setId } = req.params;
        const { numberOfQuestions = 10, title } = req.body;
        const userId = req.user.userId;

        const [set] = await db.execute(
            'SELECT * FROM vocabulary_sets WHERE id = ? AND user_id = ?',
            [setId, userId]
        );

        if (set.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Vocabulary set not found or access denied' 
            });
        }

        const [flashcards] = await db.execute(
            'SELECT * FROM flashcards WHERE set_id = ?',
            [setId]
        );

        if (flashcards.length === 0) {
            return res.status(400).json({ 
                success: false, 
                message: 'No flashcards found in this set' 
            });
        }

        const quizTitle = title || `Quiz: ${set[0].name}`;
        const [quizResult] = await db.execute(
            'INSERT INTO quizzes (set_id, title) VALUES (?, ?)',
            [setId, quizTitle]
        );
        const quizId = quizResult.insertId;

        // Xáo trộn và chọn ngẫu nhiên flashcards
        const shuffled = [...flashcards];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        const selectedFlashcards = shuffled.slice(0, Math.min(numberOfQuestions, flashcards.length));

        // Tạo câu hỏi cho mỗi flashcard
        for (const flashcard of selectedFlashcards) {
            const [questionResult] = await db.execute(
                'INSERT INTO quiz_questions (quiz_id, flashcard_id, question_text, correct_answer) VALUES (?, ?, ?, ?)',
                [quizId, flashcard.id, `What is the meaning of "${flashcard.term}"?`, flashcard.definition]
            );
            const questionId = questionResult.insertId;

            // Lấy 3 định nghĩa sai từ các flashcards khác
            const otherFlashcards = flashcards.filter(f => f.id !== flashcard.id);
            const wrongAnswers = otherFlashcards
                .sort(() => 0.5 - Math.random())
                .slice(0, 3)
                .map(f => f.definition);

            const options = [flashcard.definition, ...wrongAnswers];
            // Trộn options
            for (let i = options.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [options[i], options[j]] = [options[j], options[i]];
            }

            // Lưu options
            for (const option of options) {
                await db.execute(
                    'INSERT INTO quiz_options (question_id, option_text, is_correct) VALUES (?, ?, ?)',
                    [questionId, option, option === flashcard.definition ? 1 : 0]
                );
            }
        }

        res.json({ 
            success: true, 
            data: { 
                quizId, 
                title: quizTitle, 
                totalQuestions: selectedFlashcards.length 
            } 
        });
    } catch (error) {
        console.error('Generate quiz error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// 5. LẤY CÂU HỎI CỦA MỘT QUIZ
// GET /api/quizzes/:quizId/questions
router.get('/:quizId/questions', async (req, res) => {
    try {
        const { quizId } = req.params;
        const userId = req.user.userId;

        const [quiz] = await db.execute(
            `SELECT q.*, vs.user_id as owner_id, vs.is_public 
             FROM quizzes q
             JOIN vocabulary_sets vs ON q.set_id = vs.id
             WHERE q.id = ?`,
            [quizId]
        );

        if (quiz.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Quiz not found' 
            });
        }

        if (quiz[0].owner_id !== userId && !quiz[0].is_public) {
            return res.status(403).json({ 
                success: false, 
                message: 'Access denied' 
            });
        }

        const [questions] = await db.execute(
            `SELECT qq.*, f.term 
             FROM quiz_questions qq
             JOIN flashcards f ON qq.flashcard_id = f.id
             WHERE qq.quiz_id = ?
             ORDER BY qq.id`,
            [quizId]
        );

        for (const question of questions) {
            const [options] = await db.execute(
                'SELECT id, option_text, is_correct FROM quiz_options WHERE question_id = ?',
                [question.id]
            );
            question.options = options;
        }

        res.json({ success: true, data: questions });
    } catch (error) {
        console.error('Get questions error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// 6. NỘP BÀI QUIZ VÀ TÍNH ĐIỂM (ĐÃ SỬA LỖI)
// POST /api/quizzes/:quizId/submit
router.post('/:quizId/submit', async (req, res) => {
    try {
        const { quizId } = req.params;
        const { answers, timeSpent } = req.body;
        const userId = req.user.userId;

        console.log('=== SUBMIT QUIZ ===');
        console.log('Quiz ID:', quizId);
        console.log('User ID:', userId);
        console.log('Answers:', JSON.stringify(answers, null, 2));

        // VALIDATION: Kiểm tra answers có tồn tại không
        if (!answers) {
            return res.status(400).json({ 
                success: false, 
                message: 'Missing answers field' 
            });
        }

        // Kiểm tra quiz có tồn tại không
        const [quiz] = await db.execute(
            'SELECT id FROM quizzes WHERE id = ?',
            [quizId]
        );

        if (quiz.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Quiz not found' 
            });
        }

        // Lấy câu hỏi
        const [questions] = await db.execute(
            'SELECT id, correct_answer FROM quiz_questions WHERE quiz_id = ?',
            [quizId]
        );

        if (questions.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'No questions found for this quiz' 
            });
        }

        let score = 0;
        const results = [];

        for (const question of questions) {
            const userAnswer = answers[question.id];
            const correctAnswer = question.correct_answer;
            
            // So sánh đáp án
            const isCorrect = userAnswer && correctAnswer && 
                              userAnswer.toString().trim() === correctAnswer.toString().trim();
            
            console.log(`Question ${question.id}: User="${userAnswer}", Correct="${correctAnswer}", IsCorrect=${isCorrect}`);
            
            if (isCorrect) {
                score++;
            }
            
            results.push({
                questionId: question.id,
                userAnswer: userAnswer || '(No answer)',
                correctAnswer: correctAnswer,
                isCorrect: isCorrect
            });
        }

        const totalQuestions = questions.length;
        const percentage = (score / totalQuestions) * 100;

        console.log(`Result: ${score}/${totalQuestions} (${percentage}%)`);

        // Lưu kết quả
        await db.execute(
            `INSERT INTO user_quiz_results (user_id, quiz_id, score, total_questions, time_spent) 
             VALUES (?, ?, ?, ?, ?)`,
            [userId, quizId, score, totalQuestions, timeSpent || null]
        );

        res.json({ 
            success: true, 
            data: {
                correctCount: score,
                totalQuestions: totalQuestions,
                score: Math.round(percentage),
                percentage: percentage,
                results: results
            }
        });
    } catch (error) {
        console.error('Submit quiz error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// 7. LẤY CHI TIẾT MỘT QUIZ
// GET /api/quizzes/:quizId
router.get('/:quizId', async (req, res) => {
    try {
        const { quizId } = req.params;
        const userId = req.user.userId;

        const [quiz] = await db.execute(
            `SELECT q.*, vs.name as set_name, vs.user_id as owner_id, vs.is_public
             FROM quizzes q
             JOIN vocabulary_sets vs ON q.set_id = vs.id
             WHERE q.id = ?`,
            [quizId]
        );

        if (quiz.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Quiz not found' 
            });
        }

        if (quiz[0].owner_id !== userId && !quiz[0].is_public) {
            return res.status(403).json({ 
                success: false, 
                message: 'Access denied' 
            });
        }

        res.json({ success: true, data: quiz[0] });
    } catch (error) {
        console.error('Error getting quiz detail:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// 8. XÓA QUIZ
// DELETE /api/quizzes/:quizId
router.delete('/:quizId', async (req, res) => {
    try {
        const { quizId } = req.params;
        const userId = req.user.userId;

        const [quiz] = await db.execute(
            `SELECT q.*, vs.user_id as owner_id
             FROM quizzes q
             JOIN vocabulary_sets vs ON q.set_id = vs.id
             WHERE q.id = ?`,
            [quizId]
        );

        if (quiz.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Quiz not found' 
            });
        }

        if (quiz[0].owner_id !== userId) {
            return res.status(403).json({ 
                success: false, 
                message: 'Only the owner can delete this quiz' 
            });
        }

        await db.execute('DELETE FROM quizzes WHERE id = ?', [quizId]);

        res.json({ success: true, message: 'Quiz deleted successfully' });
    } catch (error) {
        console.error('Error deleting quiz:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;