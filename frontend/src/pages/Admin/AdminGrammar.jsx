import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { grammarService } from '../../services/grammarService';
import SearchInput from '../../components/Common/SearchInput';
import { PencilIcon, TrashIcon, PlusIcon, EyeIcon, DocumentTextIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const AdminGrammar = () => {
    const [topics, setTopics] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 5,
        total: 0,
        totalPages: 0
    });

    // Hàm tải dữ liệu
    const loadTopics = useCallback(async () => {
        setLoading(true);
        try {
            const response = await grammarService.getAllTopicsAdmin(
                pagination.page, 
                pagination.limit, 
                searchTerm
            );
            if (response.success) {
                setTopics(response.data);
                setPagination(prev => ({
                    ...prev,
                    total: response.pagination.total,
                    totalPages: response.pagination.totalPages
                }));
            }
        } catch (error) {
            console.error('Load topics error:', error);
            toast.error('Không thể tải dữ liệu');
        } finally {
            setLoading(false);
        }
    }, [pagination.page, pagination.limit, searchTerm]);

    // Tải lại khi page hoặc searchTerm thay đổi
    useEffect(() => {
        loadTopics();
    }, [loadTopics]);

    const handleSearch = (value) => {
        setSearchTerm(value);
        setPagination(prev => ({ ...prev, page: 1 }));
    };

    const handleDelete = async (id, title) => {
        if (window.confirm(`Bạn có chắc muốn xóa bài học "${title}"?`)) {
            try {
                await grammarService.deleteTopic(id);
                toast.success('Đã xóa thành công');
                loadTopics();
            } catch (error) {
                toast.error('Xóa thất bại');
            }
        }
    };

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= pagination.totalPages) {
            setPagination(prev => ({ ...prev, page: newPage }));
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const getLevelBadge = (level) => {
        switch(level) {
            case 'beginner': return <span className="px-2 py-1 text-xs bg-green-100 text-green-700 rounded-full">🌱 Sơ cấp</span>;
            case 'intermediate': return <span className="px-2 py-1 text-xs bg-yellow-100 text-yellow-700 rounded-full">📖 Trung cấp</span>;
            case 'advanced': return <span className="px-2 py-1 text-xs bg-red-100 text-red-700 rounded-full">🎓 Nâng cao</span>;
            default: return null;
        }
    };

    const renderPageNumbers = () => {
        const { page, totalPages } = pagination;
        if (totalPages <= 1) return [];
        
        let startPage = Math.max(1, page - 2);
        let endPage = Math.min(totalPages, page + 2);
        
        if (endPage - startPage < 4) {
            if (startPage === 1) endPage = Math.min(totalPages, startPage + 4);
            if (endPage === totalPages) startPage = Math.max(1, endPage - 4);
        }
        
        const pages = [];
        for (let i = startPage; i <= endPage; i++) {
            pages.push(i);
        }
        return pages;
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Quản lý Ngữ pháp</h1>
                    <p className="text-gray-500 text-sm mt-1">
                        Tổng số: {pagination.total} bài học
                    </p>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                    <SearchInput 
                        onSearch={handleSearch} 
                        placeholder="Tìm kiếm theo tiêu đề hoặc mô tả..."
                        delay={500}
                    />
                    
                    <Link 
                        to="/admin/grammar/create" 
                        className="bg-purple-600 text-white px-4 py-2 rounded-xl flex items-center justify-center gap-2 hover:bg-purple-700 transition"
                    >
                        <PlusIcon className="h-5 w-5" /> 
                        Thêm bài học
                    </Link>
                </div>
            </div>

            {/* Bảng danh sách */}
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                {topics.length === 0 ? (
                    <div className="p-12 text-center">
                        <div className="text-6xl mb-4">📚</div>
                        <p className="text-gray-500">
                            {searchTerm ? 'Không tìm thấy bài học nào' : 'Chưa có bài học ngữ pháp nào'}
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[700px]">
                            <thead className="bg-gray-50 border-b">
                                <tr>
                                    <th className="p-4 text-left w-16">ID</th>
                                    <th className="p-4 text-left">Tiêu đề</th>
                                    <th className="p-4 text-left w-32">Cấp độ</th>
                                    <th className="p-4 text-left w-36">Ngày tạo</th>
                                    <th className="p-4 text-left w-24">Bài tập</th>
                                    <th className="p-4 text-left w-36">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody>
                                {topics.map((topic) => (
                                    <tr key={topic.id} className="border-b hover:bg-gray-50 transition">
                                        <td className="p-4">{topic.id}</td>
                                        <td className="p-4">
                                            <div className="font-medium text-gray-800">{topic.title}</div>
                                            {topic.description && (
                                                <div className="text-sm text-gray-500 line-clamp-1">{topic.description}</div>
                                            )}
                                        </td>
                                        <td className="p-4">{getLevelBadge(topic.level)}</td>
                                        <td className="p-4 text-gray-600">
                                            {new Date(topic.created_at).toLocaleDateString('vi-VN')}
                                        </td>
                                        {/* 👇 CỘT BÀI TẬP 👇 */}
                                        {/* Cột bài tập */}
                                        <td className="p-4">
                                            <Link
                                                to={`/admin/grammar/topics/${topic.id}/exercises`}
                                                className="flex items-center gap-2 text-green-600 hover:text-green-700"
                                                title="Quản lý bài tập"
                                            >
                                                <DocumentTextIcon className="h-5 w-5" />
                                                <span>{topic.exercise_count || 0} bài tập</span>
                                            </Link>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex gap-2">
                                                <Link 
                                                    to={`/grammar/${topic.id}`} 
                                                    target="_blank" 
                                                    className="p-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition" 
                                                    title="Xem trước"
                                                >
                                                    <EyeIcon className="h-4 w-4 text-gray-600" />
                                                </Link>
                                                <Link 
                                                    to={`/admin/grammar/edit/${topic.id}`} 
                                                    className="p-2 bg-blue-100 rounded-lg hover:bg-blue-200 transition" 
                                                    title="Sửa"
                                                >
                                                    <PencilIcon className="h-4 w-4 text-blue-600" />
                                                </Link>
                                                <button 
                                                    onClick={() => handleDelete(topic.id, topic.title)} 
                                                    className="p-2 bg-red-100 rounded-lg hover:bg-red-200 transition" 
                                                    title="Xóa"
                                                >
                                                    <TrashIcon className="h-4 w-4 text-red-600" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Phân trang */}
                {pagination.totalPages > 1 && (
                    <div className="flex justify-center items-center gap-2 p-4 border-t flex-wrap">
                        <button
                            onClick={() => handlePageChange(pagination.page - 1)}
                            disabled={pagination.page === 1}
                            className="px-3 py-1.5 border rounded-lg disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 transition"
                        >
                            « Trước
                        </button>
                        
                        {renderPageNumbers().map(p => (
                            <button
                                key={p}
                                onClick={() => handlePageChange(p)}
                                className={`px-3 py-1.5 rounded-lg transition ${
                                    pagination.page === p
                                        ? 'bg-purple-600 text-white'
                                        : 'border hover:bg-gray-50'
                                }`}
                            >
                                {p}
                            </button>
                        ))}
                        
                        <button
                            onClick={() => handlePageChange(pagination.page + 1)}
                            disabled={pagination.page === pagination.totalPages}
                            className="px-3 py-1.5 border rounded-lg disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 transition"
                        >
                            Sau »
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminGrammar;