const flashcardService = require('../services/FlashcardService');

class FlashcardController {
  async createFlashcard(req, res) {
    try {
      const userId = req.user.userId;
      const flashcardData = req.body;
      const result = await flashcardService.createFlashcard(userId, flashcardData);
      res.status(201).json({ success: true, data: result });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  async getFlashcardsBySet(req, res) {
    try {
      const userId = req.user.userId;
      const { setId } = req.params;
      const flashcards = await flashcardService.getFlashcardsBySet(setId, userId);
      res.status(200).json({ success: true, data: flashcards });
    } catch (error) {
      res.status(403).json({ success: false, message: error.message });
    }
  }

  async getFlashcardById(req, res) {
    try {
      const { flashcardId } = req.params;
      // Kiểm tra quyền truy cập: người dùng chỉ được xem flashcard thuộc bộ từ vựng của họ hoặc bộ công khai
      const flashcard = await flashcardService.getFlashcardById(flashcardId, req.user.userId);
      res.status(200).json({ success: true, data: flashcard });
    } catch (error) {
      res.status(404).json({ success: false, message: error.message });
    }
  }

  async reviewFlashcard(req, res) {
    try {
      const userId = req.user.userId;
      const { flashcardId } = req.params;
      const { quality } = req.body;
      if (quality === undefined || quality < 0 || quality > 5) {
        return res.status(400).json({ success: false, message: 'Quality must be between 0 and 5' });
      }
      const result = await flashcardService.reviewFlashcard(userId, flashcardId, quality);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  async getDueFlashcards(req, res) {
    try {
      const userId = req.user.userId;
      const flashcards = await flashcardService.getDueFlashcards(userId);
      res.status(200).json({ success: true, data: flashcards });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  async updateFlashcard(req, res) {
    try {
      const userId = req.user.userId;
      const { flashcardId } = req.params;
      const updateData = req.body;
      const result = await flashcardService.updateFlashcard(userId, flashcardId, updateData);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  async deleteFlashcard(req, res) {
    try {
      const userId = req.user.userId;
      const { flashcardId } = req.params;
      const result = await flashcardService.deleteFlashcard(userId, flashcardId);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  async getStatistics(req, res) {
    try {
      const userId = req.user.userId;
      const stats = await flashcardService.getStatistics(userId);
      res.status(200).json({ success: true, data: stats });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  }
}

module.exports = new FlashcardController();