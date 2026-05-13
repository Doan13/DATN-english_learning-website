const express = require('express');
const flashcardController = require('../controllers/FlashcardController');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

// Tất cả routes đều cần xác thực
router.use(authMiddleware);

router.post('/', flashcardController.createFlashcard.bind(flashcardController));
router.get('/set/:setId', flashcardController.getFlashcardsBySet.bind(flashcardController));
router.post('/:flashcardId/review', flashcardController.reviewFlashcard.bind(flashcardController));
router.get('/due', flashcardController.getDueFlashcards.bind(flashcardController));

router.get('/statistics', authMiddleware, flashcardController.getStatistics.bind(flashcardController));
// ✅ Route lấy chi tiết flashcard (thêm mới)
router.get('/:flashcardId', flashcardController.getFlashcardById.bind(flashcardController));

router.put('/:flashcardId', flashcardController.updateFlashcard.bind(flashcardController));
router.delete('/:flashcardId', flashcardController.deleteFlashcard.bind(flashcardController));


module.exports = router;
