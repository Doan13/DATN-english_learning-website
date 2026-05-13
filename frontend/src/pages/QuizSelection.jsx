import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { quizService } from '../services/quizService';
import { flashcardService } from '../services/flashcardService';
import QuizCard from '../components/Quiz/QuizCard';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { PlusIcon, ArrowLeftIcon } from '@heroicons/react/24/outline';

const QuizSelection = () => {
  const { setId } = useParams();
  const navigate = useNavigate();
  const [quizzes, setQuizzes] = useState([]);
  const [setName, setSetName] = useState('');
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    loadData();
  }, [setId]);

  const loadData = async () => {
    try {
      // Lấy thông tin bộ từ vựng
      const setsRes = await flashcardService.getMySets();
      if (setsRes.success) {
        const currentSet = setsRes.data.find(s => s.id === parseInt(setId));
        if (currentSet) {
          setSetName(currentSet.name);
        }
      }
      
      // Lấy danh sách quiz
      const quizzesRes = await quizService.getQuizzesBySet(setId);
      if (quizzesRes.success) {
        setQuizzes(quizzesRes.data);
      }
    } catch (error) {
      toast.error('Không thể tải dữ liệu');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateQuiz = async () => {
    setGenerating(true);
    try {
      const response = await quizService.generateQuiz(setId, 10);
      if (response.success) {
        toast.success('Tạo quiz thành công!');
        loadData(); // Reload danh sách quiz
      }
    } catch (error) {
      toast.error('Không thể tạo quiz');
    } finally {
      setGenerating(false);
    }
  };

  const handleStartQuiz = (quizId) => {
    navigate(`/quiz/${quizId}`);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate(`/study/${setId}`)}
          className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition"
        >
          <ArrowLeftIcon className="h-5 w-5 text-gray-600" />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Bài quiz</h1>
          <p className="text-gray-500 mt-1">
            {setName} - Kiểm tra kiến thức của bạn
          </p>
        </div>
      </div>

      {/* Generate quiz button */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-6 text-white">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h3 className="text-xl font-semibold mb-1">Tạo quiz mới</h3>
            <p className="text-blue-100 text-sm">
              Tạo bài kiểm tra 10 câu hỏi từ bộ từ vựng này
            </p>
          </div>
          <button
            onClick={handleGenerateQuiz}
            disabled={generating}
            className="flex items-center gap-2 bg-white text-blue-600 px-6 py-2.5 rounded-xl font-medium hover:bg-gray-100 transition disabled:opacity-50"
          >
            {generating ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                Đang tạo...
              </>
            ) : (
              <>
                <PlusIcon className="h-5 w-5" />
                Tạo quiz mới
              </>
            )}
          </button>
        </div>
      </div>

      {/* Quiz list */}
      <div>
        <h2 className="text-xl font-semibold text-gray-800 mb-4">
          Danh sách bài quiz ({quizzes.length})
        </h2>
        
        {quizzes.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <div className="text-6xl mb-4">📝</div>
            <p className="text-gray-500 mb-4">Chưa có bài quiz nào</p>
            <button
              onClick={handleGenerateQuiz}
              className="btn-primary"
            >
              Tạo quiz đầu tiên
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {quizzes.map((quiz, idx) => (
              <motion.div
                key={quiz.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
              >
                <QuizCard
                  quiz={quiz}
                  onStart={handleStartQuiz}
                />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizSelection;