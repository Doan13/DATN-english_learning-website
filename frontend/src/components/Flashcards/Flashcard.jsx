import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { SpeakerWaveIcon, ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import { flashcardService } from '../../services/flashcardService';
import toast from 'react-hot-toast';

const Flashcard = ({ flashcard, onReviewComplete, onNext, onPrev, hasPrev, hasNext }) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const [isReviewed, setIsReviewed] = useState(false);

  const handlePlayAudio = (e) => {
    e.stopPropagation();
    if (flashcard.audio_url) {
      const audio = new Audio(flashcard.audio_url);
      audio.play().catch(err => console.error('Audio playback failed:', err));
    } else {
      toast.error('Không có âm thanh cho thẻ này');
    }
  };

  // Ánh xạ 3 cấp độ sang quality (0-5) cho thuật toán spaced repetition
  const getQuality = (level) => {
    switch (level) {
      case 'hard':
        return 2;   // Khó -> gần như quên, ôn sớm
      case 'medium':
        return 3;   // Trung bình -> nhớ nhưng cần ôn vừa phải
      case 'easy':
        return 5;   // Dễ -> nhớ rất tốt, ôn lâu
      default:
        return 3;
    }
  };

  const handleReview = async (level) => {
    const quality = getQuality(level);
    try {
      await flashcardService.reviewFlashcard(flashcard.id, quality);
      setIsReviewed(true);
      toast.success('Đã ghi nhận kết quả!');
      setTimeout(() => {
        if (onReviewComplete) onReviewComplete();
      }, 500);
    } catch (error) {
      toast.error('Có lỗi xảy ra');
      console.error(error);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto relative">
      {/* Flashcard container */}
      <div
        className="relative w-full h-96 cursor-pointer"
        onClick={() => !isReviewed && setIsFlipped(!isFlipped)}
      >
        <motion.div
          className="relative w-full h-full preserve-3d"
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.6 }}
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* MẶT TRƯỚC - nền trắng, chữ đen */}
          <div
            className="absolute w-full h-full bg-white rounded-2xl shadow-2xl p-6 flex flex-col items-center justify-center backface-hidden overflow-y-auto"
            style={{ backfaceVisibility: 'hidden' }}
          >
            {flashcard.image_url && (
              <img
                src={flashcard.image_url}
                alt={flashcard.term}
                className="max-h-32 w-auto object-contain rounded-lg mb-4 shadow-md"
                onError={(e) => {
                  console.error('Lỗi ảnh:', flashcard.image_url);
                  e.target.style.display = 'none';
                }}
              />
            )}
            <h3 className="text-4xl font-bold text-gray-800 text-center break-words">
              {flashcard.term}
            </h3>
            {flashcard.audio_url && (
              <button
                onClick={handlePlayAudio}
                className="mt-4 p-2 bg-gray-200 rounded-full hover:bg-gray-300 transition"
              >
                <SpeakerWaveIcon className="h-6 w-6 text-gray-700" />
              </button>
            )}
            <p className="text-gray-500 text-sm mt-4">Nhấn vào để lật thẻ</p>
          </div>

          {/* MẶT SAU - giữ nguyên nền trắng */}
          <div
            className="absolute w-full h-full bg-white rounded-2xl shadow-2xl p-6 flex flex-col overflow-y-auto backface-hidden"
            style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
          >
            <div className="text-center">
              {flashcard.image_url && (
                <img
                  src={flashcard.image_url}
                  alt={flashcard.term}
                  className="max-h-40 w-auto object-contain rounded-lg mx-auto mb-3"
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              )}
              <h4 className="text-2xl font-semibold text-gray-800 mb-3 break-words">
                {flashcard.definition}
              </h4>
              {flashcard.example_sentence && (
                <div className="mt-3 p-3 bg-gray-50 rounded-xl">
                  <p className="text-gray-600 italic">"{flashcard.example_sentence}"</p>
                </div>
              )}
              {flashcard.audio_url && (
                <button
                  onClick={handlePlayAudio}
                  className="mt-4 p-2 bg-gray-200 rounded-full hover:bg-gray-300 transition mx-auto"
                >
                  <SpeakerWaveIcon className="h-6 w-6 text-gray-700" />
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Nút điều hướng trái / phải (luôn hiện và hoạt động) */}
      <div className="absolute inset-y-0 left-0 flex items-center">
        <button
          onClick={() => onPrev && onPrev()}
          disabled={!hasPrev}
          className="p-2 rounded-full bg-white shadow-lg hover:bg-gray-100 transition disabled:opacity-30 disabled:cursor-not-allowed"
          style={{ transform: 'translateX(-50%)' }}
        >
          <ChevronLeftIcon className="h-8 w-8 text-gray-600" />
        </button>
      </div>
      <div className="absolute inset-y-0 right-0 flex items-center">
        <button
          onClick={() => onNext && onNext()}
          disabled={!hasNext}
          className="p-2 rounded-full bg-white shadow-lg hover:bg-gray-100 transition disabled:opacity-30 disabled:cursor-not-allowed"
          style={{ transform: 'translateX(50%)' }}
        >
          <ChevronRightIcon className="h-8 w-8 text-gray-600" />
        </button>
      </div>

      {/* Các nút đánh giá (3 cấp độ) – chỉ hiện sau khi lật thẻ và chưa đánh giá */}
      {isFlipped && !isReviewed && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 space-y-4"
        >
          <h4 className="text-center text-gray-700 font-medium">
            Bạn nhớ thẻ này như thế nào?
          </h4>
          <div className="grid grid-cols-3 gap-3">
            <button
              onClick={() => handleReview('hard')}
              className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-xl text-sm hover:scale-105 transition-transform"
            >
              😞 Khó
            </button>
            <button
              onClick={() => handleReview('medium')}
              className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-xl text-sm hover:scale-105 transition-transform"
            >
              🙂 Trung bình
            </button>
            <button
              onClick={() => handleReview('easy')}
              className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-xl text-sm hover:scale-105 transition-transform"
            >
              😊 Dễ
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default Flashcard;