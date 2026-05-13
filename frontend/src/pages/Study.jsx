import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { flashcardService } from '../services/flashcardService';
import { quizService } from '../services/quizService';
import Flashcard from '../components/Flashcards/Flashcard';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { 
  ArrowLeftIcon, 
  AcademicCapIcon, 
  DocumentTextIcon,
  ChartBarIcon,
  TrophyIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon
} from '@heroicons/react/24/outline';

const Study = () => {
  const { setId } = useParams();
  const navigate = useNavigate();
  
  const [flashcards, setFlashcards] = useState([]); //danh sách thẻ trong bộ
  const [currentIndex, setCurrentIndex] = useState(0); //thẻ đang học (số thứ tự)
  const [setInfo, setSetInfo] = useState(null); //thông tin bộ từ vựng (tên, mô tả...)
  const [loading, setLoading] = useState(true); 
  const [stats, setStats] = useState(null); //thống kê học tập
  const [quizzes, setQuizzes] = useState([]); //danh sách quiz của bộ
  const [activeTab, setActiveTab] = useState('flashcard'); //đang ở tab Flashcard hay Quiz

  const hasLoaded = useRef(false);
  
  useEffect(() => {
    if (!hasLoaded.current) {
      hasLoaded.current = true;
      loadData();
    }
  }, [setId]);

  const loadData = async () => {
    try {
      setLoading(true);
      const setsResponse = await flashcardService.getMySets();
      if (setsResponse.success) {
        const currentSet = setsResponse.data.find(s => s.id === parseInt(setId));
        setSetInfo(currentSet);
      }
      const flashcardsResponse = await flashcardService.getFlashcards(setId);
      if (flashcardsResponse.success) setFlashcards(flashcardsResponse.data);
      const statsResponse = await flashcardService.getStatistics();
      if (statsResponse.success) setStats(statsResponse.data);
      const quizzesResponse = await quizService.getQuizzesBySet(setId);
      if (quizzesResponse.success) setQuizzes(quizzesResponse.data);
    } catch (error) {
      console.error('Load data error:', error);
      toast.error('Không thể tải dữ liệu');
    } finally {
      setLoading(false);
    }
  };

  const handleReviewComplete = () => {
    if (currentIndex + 1 < flashcards.length) {
      setCurrentIndex(currentIndex + 1);
    } else {
      toast.success('🎉 Hoàn thành ôn tập! Bạn đã học xong bộ từ vựng này!');
      setCurrentIndex(0);
      loadData();
    }
  };

  const handleDeleteFlashcard = async () => {
    const currentCard = flashcards[currentIndex];
    if (!window.confirm(`Bạn có chắc muốn xóa thẻ "${currentCard.term}"?`)) return;
    try {
      const response = await flashcardService.deleteFlashcard(currentCard.id);
      if (response.success) {
        toast.success('Đã xóa flashcard');
        const newFlashcards = flashcards.filter((_, idx) => idx !== currentIndex);
        setFlashcards(newFlashcards);
        if (newFlashcards.length === 0) {
          toast('Bộ từ vựng hiện không còn thẻ nào');
        } else if (currentIndex >= newFlashcards.length) {
          setCurrentIndex(newFlashcards.length - 1);
        }
        loadData();
      } else {
        toast.error('Xóa thất bại');
      }
    } catch (error) {
      console.error(error);
      toast.error('Lỗi xóa');
    }
  };

  // HÀM XÓA QUIZ
  const handleDeleteQuiz = async (quizId, quizTitle) => {
    if (!window.confirm(`Bạn có chắc muốn xóa quiz "${quizTitle}"?`)) return;
    
    try {
      const response = await fetch(`/api/quizzes/${quizId}`, {
        method: 'DELETE',
        headers: { 
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });
      const data = await response.json();
      
      if (data.success) {
        toast.success('Đã xóa quiz thành công');
        const quizzesResponse = await quizService.getQuizzesBySet(setId);
        if (quizzesResponse.success) setQuizzes(quizzesResponse.data);
      } else {
        toast.error(data.message || 'Xóa thất bại');
      }
    } catch (error) {
      console.error('Delete quiz error:', error);
      toast.error('Có lỗi xảy ra');
    }
  };

  const handleCreateQuiz = async () => {
    try {
      toast.loading('Đang tạo quiz...', { id: 'createQuiz' });
      const response = await quizService.generateQuiz(setId, 10);
      if (response.success) {
        toast.success('Tạo quiz thành công!', { id: 'createQuiz' });
        const quizzesResponse = await quizService.getQuizzesBySet(setId);
        if (quizzesResponse.success) setQuizzes(quizzesResponse.data);
        setActiveTab('quiz');
      } else {
        toast.error('Không thể tạo quiz', { id: 'createQuiz' });
      }
    } catch (error) {
      console.error('Create quiz error:', error);
      toast.error('Có lỗi xảy ra', { id: 'createQuiz' });
    }
  };

  const handleStartQuiz = (quizId) => {
    navigate(`/quiz/${quizId}`);
  };

  const getProgressPercentage = () => {
    if (flashcards.length === 0) return 0;
    return ((currentIndex + 1) / flashcards.length) * 100;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/my-sets')} className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition">
            <ArrowLeftIcon className="h-5 w-5 text-gray-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">{setInfo?.name || 'Bộ từ vựng'}</h1>
            <p className="text-gray-500 text-sm mt-1">{flashcards.length} thẻ từ vựng</p>
          </div>
        </div>
        
        {/* Thống kê */}
        {stats && (
          <div className="flex gap-4">
            <div className="text-center">
              <div className="text-lg font-bold text-blue-600">{stats.total_learned || 0}</div>
              <div className="text-xs text-gray-500">Đã học</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-green-600">{stats.correct_count || 0}</div>
              <div className="text-xs text-gray-500">Đúng</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-yellow-600">{stats.due_count || 0}</div>
              <div className="text-xs text-gray-500">Cần ôn</div>
            </div>
          </div>
        )}
        
        <Link
          to={`/create-flashcard/${setId}`}
          className="group relative inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-medium shadow-md hover:shadow-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 overflow-hidden"
        >
          <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity"></div>
          <PlusIcon className="h-5 w-5 group-hover:rotate-90 transition-transform duration-300" />
          <span>Thêm thẻ mới</span>
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        <button onClick={() => setActiveTab('flashcard')} className={`flex items-center gap-2 px-6 py-3 font-medium transition-all ${activeTab === 'flashcard' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}>
          <DocumentTextIcon className="h-5 w-5" /> Học với Flashcards
        </button>
        <button onClick={() => setActiveTab('quiz')} className={`flex items-center gap-2 px-6 py-3 font-medium transition-all ${activeTab === 'quiz' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}>
          <AcademicCapIcon className="h-5 w-5" /> Bài Quiz
          {quizzes.length > 0 && <span className="ml-1 px-2 py-0.5 text-xs bg-blue-100 text-blue-600 rounded-full">{quizzes.length}</span>}
        </button>
      </div>

      {/* Flashcard Tab */}
      {activeTab === 'flashcard' && (
        <div className="space-y-6">
          {flashcards.length > 0 && (
            <div className="text-center">
              <p className="text-gray-600 mb-2">Thẻ {currentIndex + 1} / {flashcards.length}</p>
              <div className="w-full bg-gray-200 rounded-full h-2 max-w-md mx-auto">
                <div className="bg-blue-600 h-2 rounded-full transition-all duration-300" style={{ width: `${getProgressPercentage()}%` }} />
              </div>
            </div>
          )}

          {flashcards.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
              <div className="text-6xl mb-4">📭</div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Chưa có flashcards</h3>
              <p className="text-gray-500 mb-6">Hãy thêm thẻ đầu tiên để bắt đầu học.</p>
              <Link to={`/create-flashcard/${setId}`} className="btn-primary inline-flex items-center gap-2"><PlusIcon className="h-5 w-5" /> Thêm thẻ ngay</Link>
            </div>
          ) : (
            <>
              <AnimatePresence mode="wait">
                <motion.div key={currentIndex} initial={{ opacity: 0, x: 0 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 0 }} transition={{ duration: 0.3 }}>
                  <Flashcard
                    flashcard={flashcards[currentIndex]}
                    onReviewComplete={handleReviewComplete}
                    onNext={() => currentIndex + 1 < flashcards.length && setCurrentIndex(currentIndex + 1)}
                    onPrev={() => currentIndex - 1 >= 0 && setCurrentIndex(currentIndex - 1)}
                    hasNext={currentIndex + 1 < flashcards.length}
                    hasPrev={currentIndex - 1 >= 0}
                  />
                </motion.div>
              </AnimatePresence>

              <div className="flex justify-center gap-4 mt-6">
                <Link
                  to={`/edit-flashcard/${flashcards[currentIndex].id}`}
                  className="group relative inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl shadow-md hover:shadow-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200 font-medium"
                >
                  <PencilIcon className="h-4 w-4 group-hover:rotate-12 transition-transform" />
                  Chỉnh sửa
                </Link>
                <button
                  onClick={handleDeleteFlashcard}
                  className="group relative inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl shadow-md hover:shadow-lg hover:from-red-600 hover:to-red-700 transition-all duration-200 font-medium"
                >
                  <TrashIcon className="h-4 w-4 group-hover:scale-110 transition-transform" />
                  Xóa thẻ
                </button>
              </div>
            </>
          )}
          {flashcards.length >= 5 && (
            <div className="text-center mt-8">
              <button
                onClick={handleCreateQuiz}
                className="inline-flex items-center gap-2 px-6 py-2.5 border-2 border-purple-500 text-purple-600 rounded-xl hover:bg-purple-50 transition font-medium"
              >
                <AcademicCapIcon className="h-5 w-5" />
                Tạo quiz
              </button>
            </div>
          )}
        </div>
      )}

      {/* Quiz Tab */}
      {activeTab === 'quiz' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-6 text-white">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div><h3 className="text-xl font-semibold mb-1">📝 Tạo quiz mới</h3><p className="text-blue-100 text-sm">Tạo bài kiểm tra 10 câu hỏi từ bộ từ vựng này</p></div>
              <button onClick={handleCreateQuiz} className="bg-white text-blue-600 px-6 py-2.5 rounded-xl font-medium hover:bg-gray-100 transition">+ Tạo quiz ngay</button>
            </div>
          </div>

          {quizzes.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
              <div className="text-6xl mb-4">📝</div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Chưa có bài quiz nào</h3>
              <p className="text-gray-500 mb-6">Hãy tạo quiz đầu tiên để kiểm tra kiến thức.</p>
              <button onClick={handleCreateQuiz} className="btn-primary">Tạo quiz ngay</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {quizzes.map((quiz, idx) => (
                <motion.div 
                  key={quiz.id} 
                  initial={{ opacity: 0, y: 20 }} 
                  animate={{ opacity: 1, y: 0 }} 
                  transition={{ delay: idx * 0.1 }} 
                  className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-all relative group"
                >
                  {/* Nút xóa quiz - góc trên bên phải, chỉ hiện khi hover */}
                  <button
                    onClick={() => handleDeleteQuiz(quiz.id, quiz.title)}
                    className="absolute top-3 right-3 p-2 bg-red-100 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-200"
                    title="Xóa quiz"
                  >
                    <TrashIcon className="h-4 w-4 text-red-600" />
                  </button>

                  <div className="flex items-start justify-between mb-4 pr-8">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-800">{quiz.title}</h3>
                      <p className="text-gray-500 text-sm mt-1">{quiz.question_count || 10} câu hỏi</p>
                    </div>
                    <div className="bg-blue-100 p-2 rounded-xl">
                      <AcademicCapIcon className="h-6 w-6 text-blue-600" />
                    </div>
                  </div>
                  
                  <button 
                    onClick={() => handleStartQuiz(quiz.id)} 
                    className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-2 rounded-xl font-medium hover:from-blue-700 hover:to-indigo-700 transition"
                  >
                    Bắt đầu làm →
                  </button>
                </motion.div>
              ))}
            </div>
          )}
          <div className="text-center pt-4">
            <button onClick={() => navigate('/quiz-history')} className="text-blue-600 hover:text-blue-700 flex items-center gap-1 mx-auto">
              <ChartBarIcon className="h-4 w-4" /> Xem lịch sử làm quiz
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Study;