import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { flashcardService } from '../services/flashcardService';
import { motion } from 'framer-motion';
import { BookOpenIcon, MagnifyingGlassIcon, UserGroupIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const PublicSets = () => {
    const [publicSets, setPublicSets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filteredSets, setFilteredSets] = useState([]);

    useEffect(() => {
        loadPublicSets();
    }, []);

    useEffect(() => {
        if (searchTerm.trim() === '') {
            setFilteredSets(publicSets);
        } else {
            const filtered = publicSets.filter(set => 
                set.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (set.description && set.description.toLowerCase().includes(searchTerm.toLowerCase()))
            );
            setFilteredSets(filtered);
        }
    }, [searchTerm, publicSets]);

    const loadPublicSets = async () => {
        setLoading(true);
        try {
            const response = await flashcardService.getPublicSets();
            if (response.success) {
                setPublicSets(response.data);
                setFilteredSets(response.data);
            }
        } catch (error) {
            console.error('Error loading public sets:', error);
            toast.error('Không thể tải bộ từ vựng');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="bg-gradient-to-r from-green-600 to-teal-600 rounded-2xl p-6 text-white">
                <div className="flex items-center gap-3">
                    <div className="text-4xl">📚</div>
                    <div>
                        <h1 className="text-2xl font-bold">Bộ từ vựng công khai</h1>
                        <p className="text-green-100 mt-1">
                            Các bộ từ vựng được chia sẻ bởi admin và cộng đồng
                        </p>
                    </div>
                </div>
            </div>

            {/* Thanh tìm kiếm */}
            <div className="relative">
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                    type="text"
                    placeholder="Tìm kiếm bộ từ vựng..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full md:w-96 pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
                />
            </div>

            {/* Kết quả */}
            {filteredSets.length === 0 ? (
                <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
                    <div className="text-6xl mb-4">📭</div>
                    <p className="text-gray-500">
                        {searchTerm ? 'Không tìm thấy bộ từ vựng nào' : 'Chưa có bộ từ vựng công khai nào'}
                    </p>
                    {searchTerm && (
                        <button
                            onClick={() => setSearchTerm('')}
                            className="mt-4 text-green-600 hover:text-green-700"
                        >
                            Xóa tìm kiếm
                        </button>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredSets.map((set, idx) => (
                        <motion.div
                            key={set.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.05 }}
                            className="bg-white rounded-2xl shadow-sm hover:shadow-lg transition-all duration-300 border border-gray-100 overflow-hidden group"
                        >
                            {/* Header màu sắc */}
                            <div className="h-2 bg-gradient-to-r from-green-500 to-teal-500" />
                            
                            <div className="p-5">
                                <div className="flex items-start justify-between mb-3">
                                    <h3 className="text-lg font-semibold text-gray-800 line-clamp-1">
                                        {set.name}
                                    </h3>
                                    <div className="flex items-center gap-1 text-xs text-gray-400">
                                        <UserGroupIcon className="h-3 w-3" />
                                        <span>{set.username || 'Admin'}</span>
                                    </div>
                                </div>
                                
                                <p className="text-gray-500 text-sm line-clamp-2 mb-4 min-h-[40px]">
                                    {set.description || 'Không có mô tả'}
                                </p>
                                
                                <div className="flex items-center justify-between mt-3">
                                    <div className="flex items-center gap-2">
                                        <BookOpenIcon className="h-4 w-4 text-green-500" />
                                        <span className="text-sm text-gray-600">
                                            {set.flashcard_count || 0} thẻ
                                        </span>
                                    </div>
                                    <Link
                                        to={`/study/${set.id}`}
                                        className="inline-flex items-center gap-1 text-sm font-medium text-green-600 hover:text-green-700 group-hover:translate-x-1 transition-transform"
                                    >
                                        Học ngay
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                        </svg>
                                    </Link>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}

            {/* Thống kê */}
            {publicSets.length > 0 && (
                <div className="bg-gray-50 rounded-2xl p-4 text-center">
                    <p className="text-sm text-gray-500">
                        📚 Tổng cộng <span className="font-semibold text-green-600">{publicSets.length}</span> bộ từ vựng công khai
                    </p>
                </div>
            )}
        </div>
    );
};

export default PublicSets;