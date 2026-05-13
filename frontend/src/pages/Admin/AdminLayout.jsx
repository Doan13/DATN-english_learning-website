import React, { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { HomeIcon, AcademicCapIcon, Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline';

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const menuItems = [
    { path: '/admin', name: 'Dashboard', icon: HomeIcon },
    { path: '/admin/grammar', name: 'Quản lý Ngữ pháp', icon: AcademicCapIcon },
  ];

  const isActive = (path) => {
    if (path === '/admin' && location.pathname === '/admin') return true;
    if (path !== '/admin' && location.pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Nút menu mobile */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-xl shadow-md"
      >
        {sidebarOpen ? <XMarkIcon className="h-6 w-6" /> : <Bars3Icon className="h-6 w-6" />}
      </button>

      {/* Sidebar */}
      <aside className={`fixed top-0 left-0 z-40 w-72 h-full bg-white shadow-lg transition-transform duration-300
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="p-6 border-b">
          <h2 className="text-xl font-bold text-purple-600">Admin Panel</h2>
        </div>
        <nav className="p-4">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl mb-2 transition-all
                ${isActive(item.path) ? 'bg-purple-600 text-white' : 'text-gray-700 hover:bg-gray-100'}`}
            >
              <item.icon className="h-5 w-5" />
              <span>{item.name}</span>
            </Link>
          ))}
        </nav>
      </aside>

      {/* Nội dung chính */}
      <main className="lg:ml-72 p-6">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;