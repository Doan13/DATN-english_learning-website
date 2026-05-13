import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  TrophyIcon, 
  ChartBarIcon, 
  ArrowPathIcon,
  HomeIcon,
  ShareIcon
} from '@heroicons/react/24/outline';

const QuizResult = ({ result, quizTitle, onRetry }) => {
  const navigate = useNavigate();
  const percentage = (result.score / result.totalQuestions) * 100;
  
  const getResultMessage = () => {
    if (percentage === 100) return '🎉 Hoàn hảo! Bạn là bậc thầy!';
    if (percentage >= 80) return '🌟 Tuyệt vời! Hãy phát huy!';
    if (percentage >= 60) return '👍 Khá tốt! Cố gắng thêm nhé!';
    if (percentage >= 40) return '📚 Cần ôn tập thêm!';
    return '💪 Đừng nản! Hãy thử lại!';
  };

  const getMedal = () => {
    if (percentage === 100) return '🏆';
    if (percentage >= 80) return '🥇';
    if (percentage >= 60) return '🥈';
    if (percentage >= 40) return '🥉';
    return '📖';
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-2xl mx-auto"
    >
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-8 text-center text-white">
          <div className="text-6xl mb-3">{getMedal()}</div>
          <h2 className="text-2xl font-bold mb-2">Kết quả bài quiz</h2>
          <p className="text-blue-100">{quizTitle}</p>
        </div>

        {/* Score */}
        <div className="p-8 text-center">
          <div className="inline-flex items-center justify-center w-32 h-32 rounded-full bg-blue-100 mb-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">
                {result.score}
              </div>
              <div className="text-sm text-gray-500">
                /{result.totalQuestions}
              </div>
            </div>
          </div>
          
          <div className="mb-6">
            <div className="text-4xl font-bold text-gray-800 mb-2">
              {percentage.toFixed(0)}%
            </div>
            <p className="text-gray-600">{getResultMessage()}</p>
          </div>

          {/* Progress bar */}
          <div className="w-full bg-gray-200 rounded-full h-3 mb-6">
            <div
              className={`h-3 rounded-full transition-all duration-1000 ${
                percentage >= 70 ? 'bg-green-600' : 
                percentage >= 40 ? 'bg-yellow-600' : 'bg-red-600'
              }`}
              style={{ width: `${percentage}%` }}
            />
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="p-4 bg-gray-50 rounded-xl">
              <div className="text-2xl font-bold text-green-600">
                {result.score}
              </div>
              <div className="text-sm text-gray-500">Câu đúng</div>
            </div>
            <div className="p-4 bg-gray-50 rounded-xl">
              <div className="text-2xl font-bold text-red-600">
                {result.totalQuestions - result.score}
              </div>
              <div className="text-sm text-gray-500">Câu sai</div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-3">
            <button
              onClick={onRetry}
              className="flex items-center justify-center gap-2 bg-blue-600 text-white py-3 rounded-xl font-medium hover:bg-blue-700 transition"
            >
              <ArrowPathIcon className="h-5 w-5" />
              Làm lại quiz
            </button>
            
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => navigate('/my-sets')}
                className="flex items-center justify-center gap-2 bg-gray-100 text-gray-700 py-3 rounded-xl font-medium hover:bg-gray-200 transition"
              >
                <HomeIcon className="h-5 w-5" />
                Về trang chính
              </button>
              <button
                onClick={() => window.location.reload()}
                className="flex items-center justify-center gap-2 bg-gray-100 text-gray-700 py-3 rounded-xl font-medium hover:bg-gray-200 transition"
              >
                <ShareIcon className="h-5 w-5" />
                Chia sẻ kết quả
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default QuizResult;