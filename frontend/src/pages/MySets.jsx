import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { flashcardService } from '../services/flashcardService';
import { quizService } from '../services/quizService';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { 
  PlusIcon, 
  BookOpenIcon, 
  GlobeAltIcon, 
  LockClosedIcon,
  AcademicCapIcon,
  TrashIcon,
  PencilIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline';

const MySets = () => {
  const [sets, setSets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quizCounts, setQuizCounts] = useState({});

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Lấy danh sách bộ từ vựng
      const response = await flashcardService.getMySets();
      if (response.success) {
        setSets(response.data);
        
        // Lấy số lượng quiz cho mỗi bộ
        const counts = {};
        for (const set of response.data) {
          const quizRes = await quizService.getQuizzesBySet(set.id);
          if (quizRes.success) {
            counts[set.id] = quizRes.data.length;
          }
        }
        setQuizCounts(counts);
      }
    } catch (error) {
      console.error('Load sets error:', error);
      toast.error('Không thể tải bộ từ vựng');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Bạn có chắc muốn xóa bộ từ vựng "${name}"?`)) {
      try {
        await flashcardService.deleteSet(id);
        toast.success('Đã xóa thành công');
        loadData();
      } catch (error) {
        toast.error('Xóa thất bại');
      }
    }
  };

  const handleCreateQuiz = async (setId) => {
    try {
      toast.loading('Đang tạo quiz...', { id: 'createQuiz' });
      const response = await quizService.generateQuiz(setId, 10);
      if (response.success) {
        toast.success('Tạo quiz thành công!', { id: 'createQuiz' });
        // Cập nhật số lượng quiz
        const quizRes = await quizService.getQuizzesBySet(setId);
        if (quizRes.success) {
          setQuizCounts(prev => ({ ...prev, [setId]: quizRes.data.length }));
        }
      } else {
        toast.error('Không thể tạo quiz', { id: 'createQuiz' });
      }
    } catch (error) {
      console.error('Create quiz error:', error);
      toast.error('Có lỗi xảy ra', { id: 'createQuiz' });
    }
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
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Bộ từ vựng của tôi</h1>
          <p className="text-gray-500 mt-1">
            Quản lý và học tập với các bộ từ vựng
          </p>
        </div>
        <Link to="/create-set" className="btn-primary flex items-center gap-2">
          <PlusIcon className="h-5 w-5" />
          Tạo bộ mới
        </Link>
      </div>

      {/* Thống kê nhanh */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl shadow-sm p-4 text-center">
          <div className="text-2xl font-bold text-blue-600">{sets.length}</div>
          <div className="text-sm text-gray-500">Bộ từ vựng</div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm p-4 text-center">
          <div className="text-2xl font-bold text-green-600">
            {sets.reduce((sum, set) => sum + (set.flashcard_count || 0), 0)}
          </div>
          <div className="text-sm text-gray-500">Tổng số thẻ</div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm p-4 text-center">
          <div className="text-2xl font-bold text-purple-600">
            {sets.filter(set => set.is_public).length}
          </div>
          <div className="text-sm text-gray-500">Công khai</div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm p-4 text-center">
          <div className="text-2xl font-bold text-orange-600">
            {Object.values(quizCounts).reduce((a, b) => a + b, 0)}
          </div>
          <div className="text-sm text-gray-500">Bài quiz</div>
        </div>
      </div>

      {/* Danh sách bộ từ vựng */}
      {sets.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
          <div className="text-6xl mb-4">📚</div>
          <BookOpenIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-800 mb-2">
            Chưa có bộ từ vựng nào
          </h3>
          <p className="text-gray-500 mb-6">
            Hãy tạo bộ từ vựng đầu tiên để bắt đầu học
          </p>
          <Link to="/create-set" className="btn-primary">
            Tạo bộ từ vựng đầu tiên
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sets.map((set, idx) => (
            <motion.div
              key={set.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group"
            >
              {/* Header với màu sắc */}
              <div className={`h-2 ${set.is_public ? 'bg-green-500' : 'bg-gray-500'}`} />
              
              <div className="p-6">
                {/* Tên và trạng thái */}
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-xl font-semibold text-gray-800 line-clamp-1">
                    {set.name}
                  </h3>
                  {set.is_public ? (
                    <GlobeAltIcon className="h-5 w-5 text-green-500" title="Công khai" />
                  ) : (
                    <LockClosedIcon className="h-5 w-5 text-gray-400" title="Riêng tư" />
                  )}
                </div>
                
                {/* Mô tả */}
                <p className="text-gray-500 text-sm mb-4 line-clamp-2 min-h-[40px]">
                  {set.description || 'Không có mô tả'}
                </p>
                
                {/* Thông tin */}
                <div className="flex items-center gap-4 mb-4 text-sm">
                  <span className="flex items-center gap-1 text-blue-600">
                    <BookOpenIcon className="h-4 w-4" />
                    {set.flashcard_count || 0} thẻ
                  </span>
                  <span className="flex items-center gap-1 text-purple-600">
                    <AcademicCapIcon className="h-4 w-4" />
                    {quizCounts[set.id] || 0} quiz
                  </span>
                </div>
                
                {/* Action buttons */}
                <div className="grid grid-cols-2 gap-2 mt-4">
                  <Link
                    to={`/study/${set.id}`}
                    className="flex items-center justify-center gap-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-2 rounded-xl text-sm font-medium hover:from-blue-700 hover:to-indigo-700 transition"
                  >
                    <BookOpenIcon className="h-4 w-4" />
                    Học
                  </Link>
                  
                  <button
                    onClick={() => handleCreateQuiz(set.id)}
                    className="flex items-center justify-center gap-1 bg-purple-100 text-purple-700 py-2 rounded-xl text-sm font-medium hover:bg-purple-200 transition"
                  >
                    <AcademicCapIcon className="h-4 w-4" />
                    Tạo quiz
                  </button>
                  
                  <Link
                    to={`/quiz-selection/${set.id}`}
                    className="flex items-center justify-center gap-1 bg-green-100 text-green-700 py-2 rounded-xl text-sm font-medium hover:bg-green-200 transition"
                  >
                    <ChartBarIcon className="h-4 w-4" />
                    Làm quiz
                  </Link>
                  
                  <button
                    onClick={() => handleDelete(set.id, set.name)}
                    className="flex items-center justify-center gap-1 bg-red-100 text-red-600 py-2 rounded-xl text-sm font-medium hover:bg-red-200 transition"
                  >
                    <TrashIcon className="h-4 w-4" />
                    Xóa
                  </button>
                </div>
                
                {/* Ngày tạo */}
                <div className="mt-4 pt-3 border-t border-gray-100">
                  <p className="text-xs text-gray-400">
                    Tạo ngày: {new Date(set.created_at).toLocaleDateString('vi-VN')}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
      
      {/* Mẹo học tập */}
      {sets.length > 0 && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6 mt-6">
          <h3 className="font-semibold text-gray-800 mb-3">💡 Mẹo học tập hiệu quả</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="flex items-start gap-2">
              <span className="text-blue-600">📅</span>
              <span className="text-gray-600">Học mỗi ngày 15-20 phút để đạt hiệu quả tốt nhất</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-blue-600">🔄</span>
              <span className="text-gray-600">Ôn tập theo lịch spaced repetition được gợi ý</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-blue-600">📝</span>
              <span className="text-gray-600">Làm quiz sau khi học để kiểm tra kiến thức</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MySets;