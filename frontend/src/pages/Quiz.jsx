import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { quizService } from '../services/quizService';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline';

const Quiz = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [showResult, setShowResult] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadQuiz();
  }, [quizId]);

  const loadQuiz = async () => {
    try {
      const response = await quizService.getQuizQuestions(quizId);
      if (response.success) {
        setQuestions(response.data);
        setTimeLeft(response.data.length * 30);
      }
    } catch (error) {
      toast.error('Không thể tải quiz');
      navigate('/my-sets');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (timeLeft > 0 && !showResult) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && !showResult) {
      handleSubmit();
    }
  }, [timeLeft, showResult]);

  const handleAnswer = (questionId, answer) => {
    console.log(`📝 Đã chọn đáp án cho câu hỏi ${questionId}: "${answer}"`);
    
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }));
  };

  const handleSubmit = async () => {
    if (Object.keys(answers).length !== questions.length) {
      toast.error(`Bạn mới trả lời ${Object.keys(answers).length}/${questions.length} câu hỏi`);
      return;
    }

    console.log('=== SUBMITTING QUIZ ===');
    console.log('Answers:', answers);

    setSubmitting(true);
    
    try {
      const response = await quizService.submitQuiz(quizId, answers);
      console.log('Submit response:', response);
      
      if (response.success) {
        setResult(response.data);
        setShowResult(true);
        toast.success(`Hoàn thành quiz!`);
      } else {
        toast.error(response.message || 'Có lỗi xảy ra');
      }
    } catch (error) {
      console.error('Submit error:', error);
      toast.error(error.response?.data?.message || 'Không thể nộp bài');
    } finally {
      setSubmitting(false);
    }
  };

  const currentQuestion = questions[currentIndex];
  const isAnswered = answers[currentQuestion?.id] !== undefined;

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  // ========== HIỂN THỊ KẾT QUẢ ==========
  if (showResult && result) {
    const correctCount = result.correctCount || result.score || 0;
    const totalQuestions = result.totalQuestions || questions.length;
    const percentage = (correctCount / totalQuestions) * 100;

    return (
      <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-lg p-8 text-center">
        <div className="text-6xl mb-4">
          {percentage >= 80 ? '🎉' : percentage >= 50 ? '👍' : '📚'}
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Kết quả bài quiz</h2>
        
        <div className="text-5xl font-bold text-purple-600 mb-2">
          {correctCount}/{totalQuestions}
        </div>
        <div className="text-gray-600 mb-6">
          {Math.round(percentage)}% chính xác
        </div>
        
        <div className="w-full bg-gray-200 rounded-full h-3 mb-6">
          <div 
            className="h-3 rounded-full bg-purple-600 transition-all"
            style={{ width: `${percentage}%` }}
          />
        </div>
        
        <div className="flex gap-3">
          <button 
            onClick={() => window.location.reload()} 
            className="flex-1 bg-purple-600 text-white py-2 rounded-xl font-medium hover:bg-purple-700 transition"
          >
            Làm lại
          </button>
          <button 
            onClick={() => navigate('/my-sets')} 
            className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-xl font-medium hover:bg-gray-300 transition"
          >
            Quay lại
          </button>
        </div>
      </div>
    );
  }

  // ========== HIỂN THỊ CÂU HỎI ==========
  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <div className="text-sm text-gray-600">
            Câu hỏi {currentIndex + 1} / {questions.length}
          </div>
          <div className={`text-sm font-medium ${timeLeft < 60 ? 'text-red-600' : 'text-gray-600'}`}>
            ⏱️ {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
          </div>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-purple-600 h-2 rounded-full transition-all"
            style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Question */}
      <motion.div
        key={currentIndex}
        initial={{ opacity: 0, x: 100 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -100 }}
        className="bg-white rounded-2xl shadow-lg p-6"
      >
        <h3 className="text-xl font-semibold text-gray-800 mb-6">
          {currentQuestion?.question_text}
        </h3>
        
        <div className="space-y-3">
          {currentQuestion?.options?.map((option, idx) => {
            // ✅ SỬA LẠI CÁCH KIỂM TRA isSelected
            const isSelected = answers[currentQuestion.id] === option.option_text;
            const isCorrect = option.is_correct;
            
            return (
              <button
                key={idx}
                onClick={() => !isAnswered && handleAnswer(currentQuestion.id, option.option_text)}
                disabled={isAnswered}
                className={`
                  w-full text-left p-4 rounded-xl border-2 transition-all
                  ${isSelected 
                    ? isCorrect 
                      ? 'border-green-500 bg-green-50' 
                      : 'border-red-500 bg-red-50'
                    : 'border-gray-200 hover:border-purple-400 hover:bg-gray-50'
                  }
                  ${isAnswered ? 'cursor-default' : 'cursor-pointer'}
                `}
              >
                <div className="flex items-center justify-between">
                  <span>{option.option_text}</span>
                  {isSelected && (
                    isCorrect 
                      ? <CheckCircleIcon className="h-5 w-5 text-green-500" />
                      : <XCircleIcon className="h-5 w-5 text-red-500" />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {isAnswered && currentIndex + 1 < questions.length && (
          <button
            onClick={() => setCurrentIndex(currentIndex + 1)}
            className="w-full bg-purple-600 text-white py-3 rounded-xl font-medium hover:bg-purple-700 transition mt-6"
          >
            Câu tiếp theo →
          </button>
        )}
        
        {isAnswered && currentIndex + 1 === questions.length && (
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="w-full bg-purple-600 text-white py-3 rounded-xl font-medium hover:bg-purple-700 transition mt-6 disabled:opacity-50"
          >
            {submitting ? 'Đang nộp...' : 'Nộp bài'}
          </button>
        )}
      </motion.div>
    </div>
  );
};

export default Quiz;