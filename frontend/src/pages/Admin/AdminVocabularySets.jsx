import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { PlusIcon, EyeIcon, PencilIcon, TrashIcon, DocumentTextIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const AdminVocabularySets = () => {
    const [sets, setSets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchInput, setSearchInput] = useState('');  // Giá trị nhập trên ô input
    const [searchTerm, setSearchTerm] = useState('');    // Giá trị thực tế để tìm kiếm
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 5,
        total: 0,
        totalPages: 0
    });

    useEffect(() => {
        loadSets();
    }, [pagination.page, searchTerm]);

    const loadSets = async () => {
        setLoading(true);
        try {
            const response = await fetch(`/api/admin/vocabulary-sets?page=${pagination.page}&limit=${pagination.limit}&search=${searchTerm}`, {
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
            });
            const data = await response.json();
            if (data.success) {
                setSets(data.data);
                setPagination({
                    page: data.pagination.page,
                    limit: data.pagination.limit,
                    total: data.pagination.total,
                    totalPages: data.pagination.totalPages
                });
            }
        } catch (error) {
            console.error('Load sets error:', error);
            toast.error('Không thể tải dữ liệu');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id, name) => {
        if (window.confirm(`Bạn có chắc muốn xóa bộ từ vựng "${name}"? Toàn bộ flashcard trong bộ sẽ bị xóa.`)) {
            try {
                const response = await fetch(`/api/admin/vocabulary-sets/${id}`, {
                    method: 'DELETE',
                    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
                });
                const data = await response.json();
                if (data.success) {
                    toast.success('Đã xóa thành công');
                    loadSets();
                } else {
                    toast.error(data.message || 'Xóa thất bại');
                }
            } catch (error) {
                toast.error('Có lỗi xảy ra');
            }
        }
    };

    // Xử lý khi nhấn Enter
    const handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            setSearchTerm(searchInput);
            setPagination(prev => ({ ...prev, page: 1 }));
        }
    };

    // Xử lý khi click nút tìm kiếm
    const handleSearchClick = () => {
        setSearchTerm(searchInput);
        setPagination(prev => ({ ...prev, page: 1 }));
    };

    // Xóa tìm kiếm
    const handleClearSearch = () => {
        setSearchInput('');
        setSearchTerm('');
        setPagination(prev => ({ ...prev, page: 1 }));
    };

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= pagination.totalPages) {
            setPagination(prev => ({ ...prev, page: newPage }));
            window.scrollTo({ top: 0, behavior: 'smooth' });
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
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Quản lý Bộ từ vựng</h1>
                    <p className="text-gray-500 text-sm mt-1">
                        Tổng số: {pagination.total} bộ từ vựng
                    </p>
                </div>
                
                <div className="flex gap-3">
                    {/* Ô tìm kiếm - chỉ tìm khi nhấn Enter hoặc click nút */}
                    <div className="relative">
                        <MagnifyingGlassIcon 
                            className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 cursor-pointer hover:text-blue-600"
                            onClick={handleSearchClick}
                        />
                        <input
                            type="text"
                            placeholder="Tìm kiếm bộ từ vựng..."
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            className="pl-10 pr-10 py-2 border border-gray-300 rounded-xl w-64 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        {searchInput && (
                            <button
                                onClick={handleClearSearch}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                            >
                                ✕
                            </button>
                        )}
                    </div>
                    
                    <Link 
                        to="/admin/vocabulary-sets/create" 
                        className="bg-blue-600 text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-blue-700 transition"
                    >
                        <PlusIcon className="h-5 w-5" /> Thêm bộ từ vựng
                    </Link>
                </div>
            </div>

            {/* Bảng danh sách */}
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[800px]">
                        <thead className="bg-gray-50 border-b">
                            <tr>
                                <th className="p-4 text-left w-16">ID</th>
                                <th className="p-4 text-left">Tên bộ từ</th>
                                <th className="p-4 text-left">Người tạo</th>
                                <th className="p-4 text-center w-24">Số thẻ</th>
                                <th className="p-4 text-left w-32">Trạng thái</th>
                                <th className="p-4 text-left w-36">Ngày tạo</th>
                                <th className="p-4 text-left w-40">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sets.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="p-8 text-center text-gray-500">
                                        {searchTerm ? 'Không tìm thấy bộ từ vựng nào' : 'Chưa có bộ từ vựng nào'}
                                    </td>
                                </tr>
                            ) : (
                                sets.map((set) => (
                                    <tr key={set.id} className="border-b hover:bg-gray-50 transition">
                                        <td className="p-4">{set.id}</td>
                                        <td className="p-4">
                                            <div className="font-medium text-gray-800">{set.name}</div>
                                            {set.description && (
                                                <div className="text-sm text-gray-500 line-clamp-1">{set.description}</div>
                                            )}
                                        </td>
                                        <td className="p-4">{set.owner_name || 'N/A'}</td>
                                        <td className="p-4 text-center">
                                            <span className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded-full">
                                                {set.flashcard_count || 0} thẻ
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            {set.is_public ? (
                                                <span className="px-2 py-1 text-xs bg-green-100 text-green-700 rounded-full">Công khai</span>
                                            ) : (
                                                <span className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded-full">Riêng tư</span>
                                            )}
                                        </td>
                                        <td className="p-4 text-gray-600">
                                            {new Date(set.created_at).toLocaleDateString('vi-VN')}
                                        </td>
                                        <td className="p-4">
                                            <div className="flex gap-2">
                                                <Link 
                                                    to={`/admin/vocabulary-sets/${set.id}/flashcards`}
                                                    className="p-2 bg-green-100 rounded-lg hover:bg-green-200 transition"
                                                    title="Quản lý flashcards"
                                                >
                                                    <DocumentTextIcon className="h-4 w-4 text-green-600" />
                                                </Link>
                                                <Link 
                                                    to={`/study/${set.id}`} 
                                                    target="_blank" 
                                                    className="p-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
                                                    title="Xem trước"
                                                >
                                                    <EyeIcon className="h-4 w-4 text-gray-600" />
                                                </Link>
                                                <Link 
                                                    to={`/admin/vocabulary-sets/edit/${set.id}`}
                                                    className="p-2 bg-blue-100 rounded-lg hover:bg-blue-200 transition"
                                                    title="Sửa"
                                                >
                                                    <PencilIcon className="h-4 w-4 text-blue-600" />
                                                </Link>
                                                <button 
                                                    onClick={() => handleDelete(set.id, set.name)}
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
                                        ? 'bg-blue-600 text-white'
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

export default AdminVocabularySets;