import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { flashcardService } from '../services/flashcardService';
import { quizService } from '../services/quizService';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import Sidebar from '../components/Common/Sidebar';
import { 
  BookOpenIcon, 
  ClockIcon, 
  AcademicCapIcon,
  ArrowPathIcon,
  FireIcon,
  ArrowRightOnRectangleIcon
} from '@heroicons/react/24/outline';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mySets, setMySets] = useState([]);
  const [publicSets, setPublicSets] = useState([]);
  const [dueCount, setDueCount] = useState(0);
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quizStats, setQuizStats] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [mySetsRes, publicSetsRes, dueRes, statsRes, quizStatsRes] = await Promise.all([
        flashcardService.getMySets(),
        flashcardService.getPublicSets(),
        flashcardService.getDueFlashcards(),
        flashcardService.getStatistics(),
        quizService.getQuizStatistics()
      ]);
      
      if (mySetsRes.success) setMySets(mySetsRes.data);
      if (publicSetsRes.success) setPublicSets(publicSetsRes.data);
      if (dueRes.success) setDueCount(dueRes.data.length);
      if (statsRes.success) setStatistics(statsRes.data);
      if (quizStatsRes.success) setQuizStats(quizStatsRes.data);
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Không thể tải dữ liệu');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Kiểm tra active menu
  const isActive = (path) => {
    if (path === '/dashboard' && location.pathname === '/dashboard') return true;
    if (path !== '/dashboard' && location.pathname.startsWith(path)) return true;
    return false;
  };

  // Cấu hình menu
  const menuItems = [
    { name: 'Vocabulary', icon: '📖', path: '/public-sets', activeColor: 'text-green-600', activeBg: 'bg-green-50' },
    { name: 'Grammar', icon: '📝', path: '/grammar', activeColor: 'text-purple-600', activeBg: 'bg-purple-50' },
    { name: 'Review', icon: '🔄', path: '/review', activeColor: 'text-orange-600', activeBg: 'bg-orange-50' },
    { name: 'Practice', icon: '🎯', path: '/review', activeColor: 'text-blue-600', activeBg: 'bg-blue-50' },
  ];

  const quickStats = [
    { 
      title: 'Bộ từ vựng', 
      value: mySets.length, 
      icon: BookOpenIcon, 
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
      link: '/my-sets'
    },
    { 
      title: 'Cần ôn tập', 
      value: dueCount, 
      icon: ClockIcon, 
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100',
      link: '/review'
    },
    { 
      title: 'Điểm TB', 
      value: quizStats ? `${Math.round(quizStats.average_score || 0)}%` : '0%', 
      icon: AcademicCapIcon, 
      color: 'text-green-600',
      bgColor: 'bg-green-100',
      link: '/quiz-history'
    },
    { 
      title: 'Chuỗi ngày', 
      value: `${statistics?.study_streak || 0} ngày`, 
      icon: FireIcon, 
      color: 'text-red-600',
      bgColor: 'bg-red-100',
      link: '/statistics'
    },
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row gap-6">
      <div className="md:w-72 flex-shrink-0">
        <Sidebar />
      </div>
      

      {/* ==================== NỘI DUNG CHÍNH BÊN PHẢI ==================== */}
      <main className="flex-1 space-y-6">
       

        {/* 4 ô thống kê */}
       <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {quickStats.map((stat, idx) => (
            <Link
              key={idx}
              to={stat.link || '#'}
              className={`block ${!stat.link ? 'cursor-default' : 'hover:scale-105 transition-transform'}`}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.05 }}
                className="bg-white rounded-2xl p-4 text-center shadow-sm hover:shadow-md transition"
              >
                <div className={`${stat.bgColor} w-10 h-10 rounded-xl flex items-center justify-center mx-auto mb-3`}>
                  <stat.icon className={`h-5 w-5 ${stat.color}`} />
                </div>
                <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
                <div className="text-xs text-gray-500 mt-1">{stat.title}</div>
                {stat.link && (
                  <div className="text-xs text-blue-500 mt-2 opacity-0 group-hover:opacity-100 transition">
                    Xem chi tiết →
                  </div>
                )}
              </motion.div>
            </Link>
          ))}
        </div>

        {/* Bộ từ vựng Admin cung cấp */}
        <div>
          <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
            📚 Bộ từ vựng
            <span className="text-sm font-normal text-gray-500">(Công khai)</span>
          </h2>
          {publicSets.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
              <p className="text-gray-500">Chưa có bộ từ vựng nào từ admin</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {publicSets.slice(0, 4).map((set, idx) => (
                <motion.div
                  key={set.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="bg-white rounded-2xl shadow-sm p-6 hover:shadow-md transition border border-gray-100"
                >
                  <div className="flex items-start gap-4">
                    <div className="text-4xl">📘</div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-800">
                        {set.name}
                      </h3>
                      <p className="text-sm text-gray-600 mt-1">
                        Định nghĩa: <span className="text-blue-600">Tiếng</span>
                      </p>
                      <div className="flex items-center justify-between mt-3">
                        <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-lg">
                          📚 {set.flashcard_count || 0} bộ thể
                        </span>
                        <Link
                          to={`/study/${set.id}`}
                          className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                        >
                          Khám phá →
                        </Link>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
          {publicSets.length > 4 && (
            <div className="text-center mt-4">
              <Link to="/public-sets" className="text-blue-600 hover:text-blue-700 text-sm">
                Xem tất cả {publicSets.length} bộ từ vựng →
              </Link>
            </div>
          )}
        </div>

        {/* Bài tập đề xuất */}
        <div className="bg-gradient-to-r from-green-50 to-teal-50 rounded-2xl p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
            🎯 Bài tập đề xuất
          </h3>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-gray-700">
                Học {Math.max(0, 10 - (statistics?.total_learned || 0))} từ mới hôm nay
              </span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
              <span className="text-gray-700">Ôn tập {dueCount} từ đã học</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
              <span className="text-gray-700">Làm quiz cuối tuần</span>
            </div>
          </div>
          <Link
            to={dueCount > 0 ? '/review' : '/my-sets'}
            className="mt-4 w-full bg-white text-green-600 py-2.5 rounded-xl font-medium hover:shadow-md transition block text-center"
          >
            {dueCount > 0 ? 'Bắt đầu ôn tập →' : 'Khám phá ngay →'}
          </Link>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;