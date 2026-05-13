const grammarService = require('../services/GrammarService');

class GrammarController {
  // Lấy danh sách tất cả chủ đề
  async getAllTopics(req, res) {
    try {
      const userId = req.user.userId;
      const { level } = req.query;
      const topics = await grammarService.getAllTopics(userId, level);
      res.json({ success: true, data: topics });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // Lấy chi tiết một chủ đề
  async getTopicDetail(req, res) {
    try {
      const userId = req.user.userId;
      const { topicId } = req.params;
      const topic = await grammarService.getTopicDetail(userId, topicId);
      res.json({ success: true, data: topic });
    } catch (error) {
      if (error.message === 'Topic not found') {
        res.status(404).json({ success: false, message: error.message });
      } else {
        res.status(500).json({ success: false, message: error.message });
      }
    }
  }

  // Nộp bài tập
  async submitExercise(req, res) {
    try {
      const userId = req.user.userId;
      const { topicId } = req.params;
      const { answers } = req.body;
      
      if (!answers) {
        return res.status(400).json({ 
          success: false, 
          message: 'Missing answers' 
        });
      }
      
      const result = await grammarService.submitExercise(userId, topicId, answers);
      res.json({ success: true, data: result });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // Lấy thống kê
  async getStatistics(req, res) {
    try {
      const userId = req.user.userId;
      const stats = await grammarService.getStatistics(userId);
      res.json({ success: true, data: stats });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = new GrammarController();