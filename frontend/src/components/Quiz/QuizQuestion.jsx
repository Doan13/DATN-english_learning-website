import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline';

const QuizQuestion = ({ question, questionNumber, totalQuestions, onAnswer, isAnswered }) => {
  const [selectedOption, setSelectedOption] = useState(null);

  const handleSelect = (option) => {
    if (isAnswered) return;
    setSelectedOption(option);
    onAnswer(question.id, option.option_text, option.is_correct);
  };

  const getOptionStyle = (option) => {
    if (!selectedOption) return 'border-gray-200 hover:border-blue-400 hover:bg-gray-50';
    
    if (selectedOption.option_text === option.option_text) {
      if (option.is_correct) {
        return 'border-green-500 bg-green-50';
      }
      return 'border-red-500 bg-red-50';
    }
    
    if (option.is_correct && selectedOption) {
      return 'border-green-500 bg-green-50';
    }
    
    return 'border-gray-200 opacity-50';
  };

  const getIcon = (option) => {
    if (!selectedOption) return null;
    
    if (selectedOption.option_text === option.option_text) {
      if (option.is_correct) {
        return <CheckCircleIcon className="h-5 w-5 text-green-500" />;
      }
      return <XCircleIcon className="h-5 w-5 text-red-500" />;
    }
    
    if (option.is_correct && selectedOption) {
      return <CheckCircleIcon className="h-5 w-5 text-green-500" />;
    }
    
    return null;
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 100 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -100 }}
      className="bg-white rounded-2xl shadow-lg p-8"
    >
      {/* Question header */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-4">
          <span className="text-sm text-gray-500">
            Câu hỏi {questionNumber}/{totalQuestions}
          </span>
          {isAnswered && (
            <span className="text-sm text-gray-500">
              {selectedOption?.is_correct ? '✅ Đã trả lời' : '❌ Sai rồi!'}
            </span>
          )}
        </div>
        <h3 className="text-xl font-semibold text-gray-800 leading-relaxed">
          {question.question_text}
        </h3>
      </div>

      {/* Options */}
      <div className="space-y-3">
        {question.options?.map((option, idx) => (
          <button
            key={idx}
            onClick={() => handleSelect(option)}
            disabled={isAnswered}
            className={`
              w-full text-left p-4 rounded-xl border-2 transition-all
              ${getOptionStyle(option)}
              ${isAnswered ? 'cursor-default' : 'cursor-pointer'}
            `}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="font-medium text-gray-600">
                  {String.fromCharCode(65 + idx)}.
                </span>
                <span className="text-gray-800">{option.option_text}</span>
              </div>
              {getIcon(option)}
            </div>
          </button>
        ))}
      </div>

      {/* Feedback for wrong answer */}
      {isAnswered && !selectedOption?.is_correct && (
        <div className="mt-6 p-4 bg-red-50 rounded-xl border border-red-200">
          <p className="text-red-700 text-sm">
            <span className="font-semibold">Đáp án đúng:</span>{' '}
            {question.options?.find(opt => opt.is_correct)?.option_text}
          </p>
        </div>
      )}
    </motion.div>
  );
};

export default QuizQuestion;