import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
    UsersIcon, 
    DocumentTextIcon, 
    AcademicCapIcon,
    BookOpenIcon,
    UserPlusIcon,
    PlusCircleIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import api from '../../services/api';

const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadStats();
    }, []);

    const loadStats = async () => {
        try {
            const response = await api.get('/admin/dashboard/stats');
            if (response.data.success) {
                setStats(response.data.data);
            }
        } catch (error) {
            console.error('Error loading stats:', error);
            toast.error('Không thể tải dữ liệu thống kê');
        } finally {
            setLoading(false);
        }
    };

    const statCards = [
        { title: 'Tổng người dùng', value: stats?.totalUsers || 0, icon: UsersIcon, color: 'bg-blue-500' },
        { title: 'Flashcards', value: stats?.totalFlashcards || 0, icon: DocumentTextIcon, color: 'bg-green-500' },
        { title: 'Bộ từ vựng', value: stats?.totalSets || 0, icon: BookOpenIcon, color: 'bg-purple-500' },
        { title: 'Bài học ngữ pháp', value: stats?.totalGrammar || 0, icon: AcademicCapIcon, color: 'bg-pink-500' },
    ];

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
            </div>
        );
    }

    return (
        <div>
            <h1 className="text-2xl font-bold text-gray-800 mb-6">Dashboard</h1>
            
            {/* 4 ô thống kê chính */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {statCards.map((stat, idx) => (
                    <div key={idx} className="bg-white rounded-2xl shadow-sm p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-500 text-sm">{stat.title}</p>
                                <p className="text-3xl font-bold text-gray-800 mt-2">{stat.value}</p>
                            </div>
                            <div className={`${stat.color} p-3 rounded-xl`}>
                                <stat.icon className="h-6 w-6 text-white" />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Thông tin thêm */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">📈 Hoạt động gần đây</h2>
                    <div className="space-y-3">
                        <div className="flex justify-between items-center">
                            <span className="text-gray-600">Người dùng mới (7 ngày)</span>
                            <span className="font-semibold text-blue-600">{stats?.newUsersThisWeek || 0}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-gray-600">Flashcard mới (7 ngày)</span>
                            <span className="font-semibold text-green-600">{stats?.newFlashcardsThisWeek || 0}</span>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">🎯 Tỉ lệ</h2>
                    <div className="space-y-3">
                        <div className="flex justify-between items-center">
                            <span className="text-gray-600">Trung bình flashcard/bộ</span>
                            <span className="font-semibold text-purple-600">
                                {stats?.totalFlashcards && stats?.totalSets 
                                    ? (stats.totalFlashcards / stats.totalSets).toFixed(1) 
                                    : 0}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;