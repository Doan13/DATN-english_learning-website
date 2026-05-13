import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { 
  ArrowRightOnRectangleIcon,
  Bars3Icon,
  XMarkIcon
} from '@heroicons/react/24/outline';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Kiểm tra kích thước màn hình
  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth >= 768) {
        setIsOpen(true);
      } else {
        setIsOpen(false);
      }
    };
    
    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  // Đóng sidebar khi chuyển trang trên mobile
  useEffect(() => {
    if (isMobile) {
      setIsOpen(false);
    }
  }, [location.pathname, isMobile]);

  // Kiểm tra active menu
  const isActive = (path) => {
    if (path === '/dashboard' && location.pathname === '/dashboard') return true;
    if (path !== '/dashboard' && location.pathname.startsWith(path)) return true;
    return false;
  };

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  // Cấu hình menu
  const menuItems = [
    { name: 'Vocabulary', icon: '📖', path: '/public-sets', activeColor: 'text-green-600', activeBg: 'bg-green-50' },
    { name: 'Grammar', icon: '📝', path: '/grammar', activeColor: 'text-purple-600', activeBg: 'bg-purple-50' },
    { name: 'Review', icon: '🔄', path: '/review', activeColor: 'text-orange-600', activeBg: 'bg-orange-50' },
    //{ name: 'Practice', icon: '🎯', path: '/review', activeColor: 'text-blue-600', activeBg: 'bg-blue-50' },
  ];

  // Nội dung sidebar
  const sidebarContent = (
    <div className="flex flex-col">
      {/* Menu chính */}
      <div className="space-y-1">
        {menuItems.map((item, idx) => {
          const active = isActive(item.path);
          return (
            <Link
              key={idx}
              to={item.path}
              className={`flex items-center justify-between w-full px-4 py-3 rounded-xl transition-all ${
                active 
                  ? `${item.activeBg} ${item.activeColor} font-medium` 
                  : 'text-gray-500 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">{item.icon}</span>
                <span>{item.name}</span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Ngăn cách */}
      <div className="my-3 border-t border-gray-100"></div>

      {/* My vocabulary */}
      <div className="space-y-1">
        <Link
          to="/my-sets"
          className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl transition-all ${
            isActive('/my-sets') 
              ? 'bg-teal-50 text-teal-600 font-medium' 
              : 'text-gray-500 hover:bg-gray-50'
          }`}
        >
          <span className="text-xl">📚</span>
          <span>My vocabulary</span>
        </Link>
      </div>

      {/* Ngăn cách */}
      <div className="my-3 border-t border-gray-100"></div>

      {/* Logout */}
      <button
        onClick={handleLogout}
        className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-red-500 hover:bg-red-50 transition"
      >
        <ArrowRightOnRectangleIcon className="h-5 w-5" />
        <span>Logout</span>
      </button>

      {/* Profile */}
      <div className="mt-3 pt-3 border-t border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 flex items-center justify-center">
            <span className="text-white font-bold text-lg">
              {user?.username?.charAt(0).toUpperCase() || 'U'}
            </span>
          </div>
          <div>
            <p className="font-medium text-gray-800">{user?.username || 'User'}</p>
            <p className="text-xs text-gray-500">Profile</p>
          </div>
        </div>
      </div>

      {/* 👇 THÊM CÂU NÓI BÁC HỒ VÀO ĐÂY 👇 */}
      <div className="mt-6 pt-4 border-t border-gray-100">
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4">
          <div className="text-center">
            <div className="text-2xl mb-2">📖</div>
            <p className="text-gray-700 text-xs italic leading-relaxed">
              "Một ngày 10 chữ, mười ngày 100 chữ, một tháng là 300 chữ, 
              một năm là cũng thạo khá rồi đấy. Mà chỉ có chí thôi là làm được"
            </p>
            <p className="text-right text-xs font-medium text-gray-500 mt-2">
              — Chủ tịch Hồ Chí Minh
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Nút toggle sidebar trên mobile */}
      {isMobile && !isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed top-4 left-4 z-50 p-2 bg-white rounded-xl shadow-lg md:hidden"
        >
          <Bars3Icon className="h-6 w-6 text-gray-600" />
        </button>
      )}

      {/* Overlay */}
      {isMobile && isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          ${isMobile ? 'fixed top-0 left-0 z-50 w-72 h-full' : 'relative w-72'}
          bg-white shadow-lg
          transition-transform duration-300 ease-in-out
          overflow-y-auto
          ${isMobile ? (isOpen ? 'translate-x-0' : '-translate-x-full') : 'translate-x-0'}
          md:rounded-2xl
        `}
      >
        <div className="p-4">
          {isMobile && isOpen && (
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition md:hidden"
            >
              <XMarkIcon className="h-5 w-5 text-gray-600" />
            </button>
          )}
          {sidebarContent}
        </div>
      </aside>
    </>
  );
};

export default Sidebar;