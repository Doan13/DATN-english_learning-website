const flashcardRepository = require('../repositories/FlashcardRepository');
const vocabularySetRepository = require('../repositories/VocabularySetRepository');
const progressRepository = require('../repositories/ProgressRepository');

class FlashcardService {
  async createFlashcard(userId, data) {
    const { setId, term, definition, example_sentence, image_url, audio_url, difficulty } = data;
    const set = await vocabularySetRepository.findById(setId);
    if (!set) throw new Error('Vocabulary set not found');
    if (set.user_id !== userId) throw new Error('You do not have permission to add flashcards to this set');
    const flashcardId = await flashcardRepository.create({
      setId, term, definition, example_sentence, image_url, audio_url, difficulty
    });
    return { id: flashcardId, ...data };
  }

  async getFlashcardsBySet(setId, userId) {
    const set = await vocabularySetRepository.findById(setId);
    if (!set) throw new Error('Vocabulary set not found');
    if (set.user_id !== userId && !set.is_public) throw new Error('This vocabulary set is private');
    const flashcards = await flashcardRepository.findBySetId(setId);
    const flashcardsWithProgress = await Promise.all(
      flashcards.map(async (card) => {
        const progress = await progressRepository.getOrCreateProgress(userId, card.id);
        return { ...card, progress: { nextReviewDate: progress.next_review_date, repetitions: progress.repetitions } };
      })
    );
    return flashcardsWithProgress;
  }

  async getFlashcardById(flashcardId, userId) {
    const flashcard = await flashcardRepository.findById(flashcardId);
    if (!flashcard) throw new Error('Flashcard not found');
    const set = await vocabularySetRepository.findById(flashcard.set_id);
    if (set.user_id !== userId && !set.is_public) throw new Error('Access denied');
    return flashcard;
  }

  async reviewFlashcard(userId, flashcardId, quality) {
    const flashcard = await flashcardRepository.findById(flashcardId);
    if (!flashcard) throw new Error('Flashcard not found');
    return await progressRepository.updateProgress(userId, flashcardId, quality);
  }

  async getDueFlashcards(userId) {
    return await progressRepository.getDueFlashcards(userId);
  }

  async updateFlashcard(userId, flashcardId, data) {
    const flashcard = await flashcardRepository.findById(flashcardId);
    if (!flashcard) throw new Error('Flashcard not found');
    const set = await vocabularySetRepository.findById(flashcard.set_id);
    if (set.user_id !== userId) throw new Error('You do not have permission to update this flashcard');
    
    // Chỉ cập nhật các trường có trong data (partial update)
    const updateFields = {};
    if (data.term !== undefined) updateFields.term = data.term;
    if (data.definition !== undefined) updateFields.definition = data.definition;
    if (data.example_sentence !== undefined) updateFields.example_sentence = data.example_sentence;
    if (data.difficulty !== undefined) updateFields.difficulty = data.difficulty;
    if (data.image_url !== undefined) updateFields.image_url = data.image_url;
    if (data.audio_url !== undefined) updateFields.audio_url = data.audio_url;
    
    if (Object.keys(updateFields).length === 0) throw new Error('No fields to update');
    return await flashcardRepository.update(flashcardId, updateFields);
  }
  
  async deleteFlashcard(userId, flashcardId) {
    const flashcard = await flashcardRepository.findById(flashcardId);
    if (!flashcard) return false;
    const set = await vocabularySetRepository.findById(flashcard.set_id);
    if (set.user_id !== userId) throw new Error('You do not have permission to delete this flashcard');
    return await flashcardRepository.delete(flashcardId);
  }

  async getStatistics(userId) {
    return await progressRepository.getStatistics(userId);
  }
}

module.exports = new FlashcardService();