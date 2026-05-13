import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PencilIcon, TrashIcon, EyeIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const AdminFlashcards = () => {
    const [flashcards, setFlashcards] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0
    });

    useEffect(() => {
        loadFlashcards();
    }, [pagination.page, searchTerm]);

    const loadFlashcards = async () => {
        setLoading(true);
        try {
            const response = await fetch(`/api/admin/flashcards?page=${pagination.page}&limit=${pagination.limit}&search=${searchTerm}`, {
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
            });
            const data = await response.json();
            if (data.success) {
                setFlashcards(data.data);
                setPagination(prev => ({
                    ...prev,
                    total: data.pagination.total,
                    totalPages: data.pagination.totalPages
                }));
            }
        } catch (error) {
            console.error('Load flashcards error:', error);
            toast.error('Không thể tải flashcards');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id, term) => {
        if (!window.confirm(`Xóa flashcard "${term}"?`)) return;
        
        try {
            const response = await fetch(`/api/admin/flashcards/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
            });
            const data = await response.json();
            if (data.success) {
                toast.success('Đã xóa flashcard');
                loadFlashcards();
            } else {
                toast.error(data.message || 'Xóa thất bại');
            }
        } catch (error) {
            toast.error('Có lỗi xảy ra');
        }
    };

    const handleSearch = (e) => {
        setSearchTerm(e.target.value);
        setPagination(prev => ({ ...prev, page: 1 }));
    };

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= pagination.totalPages) {
            setPagination(prev => ({ ...prev, page: newPage }));
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const getDifficultyBadge = (difficulty) => {
        switch(difficulty) {
            case 'easy': return <span className="px-2 py-1 text-xs bg-green-100 text-green-700 rounded-full">Dễ</span>;
            case 'medium': return <span className="px-2 py-1 text-xs bg-yellow-100 text-yellow-700 rounded-full">Trung bình</span>;
            case 'hard': return <span className="px-2 py-1 text-xs bg-red-100 text-red-700 rounded-full">Khó</span>;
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
                    <h1 className="text-2xl font-bold text-gray-800">Quản lý Flashcards</h1>
                    <p className="text-gray-500 text-sm mt-1">
                        Tổng số: {pagination.total} flashcards
                    </p>
                </div>
                
                <div className="relative">
                    <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Tìm kiếm flashcard..."
                        value={searchTerm}
                        onChange={handleSearch}
                        className="pl-10 pr-4 py-2 border border-gray-300 rounded-xl w-64 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                </div>
            </div>

            {/* Bảng danh sách flashcards */}
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[900px]">
                        <thead className="bg-gray-50 border-b">
                            <tr>
                                <th className="p-4 text-left w-16">ID</th>
                                <th className="p-4 text-left">Từ vựng</th>
                                <th className="p-4 text-left">Định nghĩa</th>
                                <th className="p-4 text-left">Bộ sở hữu</th>
                                <th className="p-4 text-center w-24">Độ khó</th>
                                <th className="p-4 text-left w-36">Ngày tạo</th>
                                <th className="p-4 text-left w-32">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            {flashcards.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="p-8 text-center text-gray-500">
                                        Không có flashcards nào
                                    </td>
                                </tr>
                            ) : (
                                flashcards.map((card) => (
                                    <tr key={card.id} className="border-b hover:bg-gray-50 transition">
                                        <td className="p-4">{card.id}</td>
                                        <td className="p-4">
                                            <div className="font-medium text-gray-800">{card.term}</div>
                                            {card.example_sentence && (
                                                <div className="text-sm text-gray-500 line-clamp-1 italic">
                                                    "{card.example_sentence}"
                                                </div>
                                            )}
                                        </td>
                                        <td className="p-4">
                                            <div className="max-w-md line-clamp-2">{card.definition}</div>
                                        </td>
                                        <td className="p-4">
                                            <div>
                                                <span className="font-medium">{card.set_name || 'N/A'}</span>
                                                <div className="text-xs text-gray-400">by {card.owner_name}</div>
                                            </div>
                                        </td>
                                        <td className="p-4 text-center">
                                            {getDifficultyBadge(card.difficulty)}
                                        </td>
                                        <td className="p-4 text-gray-600">
                                            {new Date(card.created_at).toLocaleDateString('vi-VN')}
                                        </td>
                                        <td className="p-4">
                                            <div className="flex gap-2">
                                                <Link 
                                                    to={`/study/${card.set_id}`} 
                                                    target="_blank" 
                                                    className="p-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
                                                    title="Xem trong học tập"
                                                >
                                                    <EyeIcon className="h-4 w-4 text-gray-600" />
                                                </Link>
                                                <Link 
                                                    to={`/admin/flashcards/edit/${card.id}`}
                                                    className="p-2 bg-blue-100 rounded-lg hover:bg-blue-200 transition"
                                                    title="Sửa"
                                                >
                                                    <PencilIcon className="h-4 w-4 text-blue-600" />
                                                </Link>
                                                <button 
                                                    onClick={() => handleDelete(card.id, card.term)}
                                                    className="p-2 bg-red-100 rounded-lg hover:bg-red-200 transition"
                                                    title="Xóa"
                                                >
                                                    <TrashIcon className="h-4 w-4 text-red-600" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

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

export default AdminFlashcards;