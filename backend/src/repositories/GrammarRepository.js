const db = require('../config/database');
const GrammarTopic = require('../models/GrammarTopic');
const GrammarExercise = require('../models/GrammarExercise');

class GrammarRepository {
  // ========== TOPICS ==========
  
  // Lấy tất cả chủ đề ngữ pháp
  async getAllTopics(level = null) {
    let query = `
      SELECT gt.*, 
        (SELECT COUNT(*) FROM grammar_exercises WHERE topic_id = gt.id) as exercise_count
      FROM grammar_topics gt
    `;
    const params = [];
    
    if (level && level !== 'all') {
      query += ` WHERE gt.level = ?`;
      params.push(level);
    }
    
    query += ` ORDER BY 
      CASE gt.level 
        WHEN 'beginner' THEN 1 
        WHEN 'intermediate' THEN 2 
        WHEN 'advanced' THEN 3 
      END, gt.id`;
    
    const [rows] = await db.execute(query, params);
    return rows;
  }

  // Lấy chủ đề theo id
  async getTopicById(id) {
    const [rows] = await db.execute(
      'SELECT * FROM grammar_topics WHERE id = ?',
      [id]
    );
    return rows[0] || null;
  }

  // ========== EXERCISES ==========
  
  // Lấy bài tập theo topic_id
  async getExercisesByTopicId(topicId) {
    const [rows] = await db.execute(
      'SELECT * FROM grammar_exercises WHERE topic_id = ?',
      [topicId]
    );
    return rows;
  }

  // Lấy một bài tập theo id
  async getExerciseById(id) {
    const [rows] = await db.execute(
      'SELECT * FROM grammar_exercises WHERE id = ?',
      [id]
    );
    return rows[0] || null;
  }

  // ========== USER PROGRESS ==========
  
  // Lấy hoặc tạo progress cho user
  async getOrCreateProgress(userId, topicId) {
    let [rows] = await db.execute(
      'SELECT * FROM user_grammar_progress WHERE user_id = ? AND topic_id = ?',
      [userId, topicId]
    );
    
    if (rows.length === 0) {
      await db.execute(
        'INSERT INTO user_grammar_progress (user_id, topic_id) VALUES (?, ?)',
        [userId, topicId]
      );
      [rows] = await db.execute(
        'SELECT * FROM user_grammar_progress WHERE user_id = ? AND topic_id = ?',
        [userId, topicId]
      );
    }
    
    return rows[0];
  }

  // Cập nhật progress (điểm số, hoàn thành)
  async updateProgress(userId, topicId, score, completed) {
    const today = new Date().toISOString().split('T')[0];
    const [result] = await db.execute(
      `UPDATE user_grammar_progress 
       SET score = ?, completed = ?, last_studied = ?, updated_at = NOW()
       WHERE user_id = ? AND topic_id = ?`,
      [score, completed, today, userId, topicId]
    );
    return result.affectedRows > 0;
  }

  // Lấy tất cả progress của user
  async getUserProgress(userId) {
    const [rows] = await db.execute(
      `SELECT topic_id, completed, score, last_studied 
       FROM user_grammar_progress 
       WHERE user_id = ?`,
      [userId]
    );
    return rows;
  }
}

module.exports = new GrammarRepository();