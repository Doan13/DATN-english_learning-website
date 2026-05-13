import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { quizService } from '../services/quizService';
import QuizQuestion from '../components/Quiz/QuizQuestion';
import QuizResult from '../components/Quiz/QuizResult';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

const QuizPage = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [showResult, setShowResult] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState(null);
  const [startTime, setStartTime] = useState(null);

  useEffect(() => {
    loadQuiz();
  }, [quizId]);

  useEffect(() => {
    if (timeLeft > 0 && !showResult && !loading) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && !showResult && !loading) {
      handleSubmit();
    }
  }, [timeLeft, showResult, loading]);

  const loadQuiz = async () => {
    try {
      setLoading(true);
      
      // Lấy thông tin quiz
      const quizRes = await quizService.getQuizDetail(quizId);
      if (quizRes.success) {
        setQuiz(quizRes.data);
      }
      
      // Lấy câu hỏi
      const questionsRes = await quizService.getQuizQuestions(quizId);
      if (questionsRes.success) {
        setQuestions(questionsRes.data);
        // Tính thời gian làm bài: 30 giây mỗi câu
        const totalTime = questionsRes.data.length * 30;
        setTimeLeft(totalTime);
        setStartTime(Date.now());
      }
    } catch (error) {
      console.error('Load quiz error:', error);
      toast.error('Không thể tải quiz');
      navigate('/my-sets');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (questionId, answer, isCorrect) => {
    setAnswers({
      ...answers,
      [questionId]: { answer, isCorrect }
    });
  };

  const handleNext = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex(currentIndex + 1);
    } else {
      handleSubmit();
    }
  };

  const handleSubmit = async () => {
    const timeSpent = Math.floor((Date.now() - startTime) / 1000);
    
    try {
      const response = await quizService.submitQuiz(quizId, answers, timeSpent);
      if (response.success) {
        setResult(response.data);
        setShowResult(true);
        toast.success('Hoàn thành quiz!');
      }
    } catch (error) {
      toast.error('Có lỗi xảy ra khi nộp bài');
    }
  };

  const handleRetry = () => {
    setCurrentIndex(0);
    setAnswers({});
    setShowResult(false);
    setResult(null);
    setTimeLeft(questions.length * 30);
    setStartTime(Date.now());
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (showResult && result) {
    return (
      <QuizResult
        result={result}
        quizTitle={quiz?.title || 'Quiz'}
        onRetry={handleRetry}
      />
    );
  }

  const currentQuestion = questions[currentIndex];
  const isAnswered = answers[currentQuestion?.id] !== undefined;
  const progress = ((currentIndex + (isAnswered ? 1 : 0)) / questions.length) * 100;

  return (
    <div className="max-w-3xl mx-auto">
      {/* Quiz header */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">{quiz?.title}</h1>
            <p className="text-gray-500 text-sm mt-1">
              {questions.length} câu hỏi
            </p>
          </div>
          <div className={`text-lg font-bold ${timeLeft < 60 ? 'text-red-600' : 'text-gray-600'}`}>
            ⏱️ {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
          </div>
        </div>
        
        {/* Progress bar */}
        <div className="relative pt-1">
          <div className="flex justify-between text-xs text-gray-500 mb-1">
            <span>Tiến độ</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Current question */}
      <AnimatePresence mode="wait">
        <QuizQuestion
          key={currentIndex}
          question={currentQuestion}
          questionNumber={currentIndex + 1}
          totalQuestions={questions.length}
          onAnswer={handleAnswer}
          isAnswered={isAnswered}
        />
      </AnimatePresence>

      {/* Navigation button */}
      {isAnswered && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6"
        >
          <button
            onClick={handleNext}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 rounded-xl font-medium hover:from-blue-700 hover:to-indigo-700 transition-all duration-200"
          >
            {currentIndex + 1 === questions.length ? 'Hoàn thành quiz →' : 'Câu tiếp theo →'}
          </button>
        </motion.div>
      )}
    </div>
  );
};

export default QuizPage;