import React from 'react';
import { Link } from 'react-router-dom';
import { AcademicCapIcon, ClockIcon, ChartBarIcon } from '@heroicons/react/24/outline';

const QuizCard = ({ quiz, onStart }) => {
  const getScoreColor = (percentage) => {
    if (percentage >= 80) return 'text-green-600';
    if (percentage >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-all duration-300">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-xl font-semibold text-gray-800 mb-2">
            {quiz.title}
          </h3>
          <p className="text-gray-500 text-sm">
            {quiz.question_count || 0} câu hỏi
          </p>
        </div>
        <div className="bg-blue-100 p-3 rounded-xl">
          <AcademicCapIcon className="h-6 w-6 text-blue-600" />
        </div>
      </div>

      <div className="space-y-3 mb-6">
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <ClockIcon className="h-4 w-4" />
          <span>Thời gian: ~{Math.floor((quiz.question_count || 10) * 0.5)} phút</span>
        </div>
        
        {quiz.last_score !== undefined && (
          <div className="flex items-center gap-2 text-sm">
            <ChartBarIcon className="h-4 w-4 text-gray-500" />
            <span className="text-gray-500">Điểm gần nhất:</span>
            <span className={`font-semibold ${getScoreColor(quiz.last_score)}`}>
              {quiz.last_score}/{quiz.question_count || 10}
            </span>
          </div>
        )}
      </div>

      <button
        onClick={() => onStart(quiz.id)}
        className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-2.5 rounded-xl font-medium hover:from-blue-700 hover:to-indigo-700 transition-all duration-200"
      >
        Bắt đầu làm bài →
      </button>
    </div>
  );
};

export default QuizCard;