import React, { useState, useEffect } from 'react';
import { flashcardService } from '../services/flashcardService';
import Flashcard from '../components/Flashcards/Flashcard';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

const Review = () => {
  const [flashcards, setFlashcards] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDueFlashcards();
  }, []);

  const loadDueFlashcards = async () => {
    try {
      const response = await flashcardService.getDueFlashcards();
      if (response.success) {
        setFlashcards(response.data);
      }
    } catch (error) {
      toast.error('Không thể tải flashcards cần ôn tập');
    } finally {
      setLoading(false);
    }
  };

  const handleReviewComplete = () => {
    if (currentIndex + 1 < flashcards.length) {
      setCurrentIndex(currentIndex + 1);
    } else {
      toast.success('🎉 Hoàn thành ôn tập hôm nay!');
      setCurrentIndex(0);
      loadDueFlashcards();
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (flashcards.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card text-center py-12"
      >
        <div className="text-6xl mb-4">🎉</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          Chúc mừng!
        </h2>
        <p className="text-gray-600">
          Hôm nay bạn không có từ vựng nào cần ôn tập.
        </p>
      </motion.div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Ôn tập từ vựng</h1>
        <p className="text-gray-600">
          Hôm nay bạn cần ôn {flashcards.length} thẻ
        </p>
        <div className="w-full bg-gray-200 rounded-full h-2 mt-4 max-w-md mx-auto">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all"
            style={{ width: `${((currentIndex + 1) / flashcards.length) * 100}%` }}
          />
        </div>
        <p className="text-sm text-gray-500 mt-2">
          Thẻ {currentIndex + 1} / {flashcards.length}
        </p>
      </div>

      <Flashcard
        flashcard={flashcards[currentIndex]}
        onReviewComplete={handleReviewComplete}
      />
    </div>
  );
};

export default Review;