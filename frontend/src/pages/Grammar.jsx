import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { grammarService } from '../services/grammarService';
import { motion } from 'framer-motion';
import { BookOpenIcon, ChevronRightIcon, MagnifyingGlassIcon, DocumentTextIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const Grammar = () => {
    const [topics, setTopics] = useState([]);
    const [filteredTopics, setFilteredTopics] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedLevel, setSelectedLevel] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        loadTopics();
    }, []);

    useEffect(() => {
        filterTopics();
    }, [selectedLevel, searchTerm, topics]);

    const loadTopics = async () => {
        setLoading(true);
        try {
            const response = await grammarService.getAllTopics();
            if (response.success) {
                setTopics(response.data);
                setFilteredTopics(response.data);
            }
        } catch (error) {
            console.error('Error loading grammar:', error);
            toast.error('Không thể tải dữ liệu');
        } finally {
            setLoading(false);
        }
    };

    const filterTopics = () => {
        let filtered = [...topics];
        
        if (selectedLevel !== 'all') {
            filtered = filtered.filter(t => t.level === selectedLevel);
        }
        
        if (searchTerm.trim()) {
            filtered = filtered.filter(t => 
                t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (t.description && t.description.toLowerCase().includes(searchTerm.toLowerCase()))
            );
        }
        
        setFilteredTopics(filtered);
    };

    const getLevelBadge = (level) => {
        switch(level) {
            case 'beginner': return <span className="px-2 py-1 text-xs bg-green-100 text-green-700 rounded-full">🌱 Sơ cấp</span>;
            case 'intermediate': return <span className="px-2 py-1 text-xs bg-yellow-100 text-yellow-700 rounded-full">📖 Trung cấp</span>;
            case 'advanced': return <span className="px-2 py-1 text-xs bg-red-100 text-red-700 rounded-full">🎓 Nâng cao</span>;
            default: return null;
        }
    };

    const getProgressBar = (progress) => {
        if (!progress || progress.score === 0) return null;
        return (
            <div className="mt-2">
                <div className="w-full bg-gray-200 rounded-full h-1.5">
                    <div 
                        className="bg-green-500 h-1.5 rounded-full transition-all"
                        style={{ width: `${progress.score}%` }}
                    />
                </div>
                <p className="text-xs text-gray-500 mt-1">Đã học {progress.score}%</p>
            </div>
        );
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
            <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl p-6 text-white">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">📝 Ngữ pháp tiếng Anh</h1>
                        <p className="text-purple-100 mt-1">Các chủ điểm ngữ pháp thông dụng</p>
                    </div>
                    <div className="text-right">
                        <div className="text-2xl font-bold">{topics.length}</div>
                        <div className="text-sm text-purple-100">Chủ đề</div>
                    </div>
                </div>
            </div>

            {/* Filter và Search */}
            <div className="flex flex-col md:flex-row gap-4 justify-between">
                <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm text-gray-500">Lọc theo cấp độ:</span>
                    <button
                        onClick={() => setSelectedLevel('all')}
                        className={`px-3 py-1 rounded-full text-sm transition ${
                            selectedLevel === 'all' 
                                ? 'bg-purple-600 text-white' 
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                    >
                        Tất cả
                    </button>
                    <button
                        onClick={() => setSelectedLevel('beginner')}
                        className={`px-3 py-1 rounded-full text-sm transition ${
                            selectedLevel === 'beginner' 
                                ? 'bg-green-600 text-white' 
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                    >
                        🌱 Sơ cấp
                    </button>
                    <button
                        onClick={() => setSelectedLevel('intermediate')}
                        className={`px-3 py-1 rounded-full text-sm transition ${
                            selectedLevel === 'intermediate' 
                                ? 'bg-yellow-600 text-white' 
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                    >
                        📖 Trung cấp
                    </button>
                    <button
                        onClick={() => setSelectedLevel('advanced')}
                        className={`px-3 py-1 rounded-full text-sm transition ${
                            selectedLevel === 'advanced' 
                                ? 'bg-red-600 text-white' 
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                    >
                        🎓 Nâng cao
                    </button>
                </div>
                
                <div className="relative">
                    <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Tìm kiếm bài học..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 pr-4 py-2 w-full md:w-64 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                </div>
            </div>

            {/* Danh sách bài học */}
            {filteredTopics.length === 0 ? (
                <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
                    <div className="text-6xl mb-4">📭</div>
                    <p className="text-gray-500">Không tìm thấy bài học ngữ pháp nào</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {filteredTopics.map((topic, idx) => (
                        <Link to={`/grammar/${topic.id}`} key={topic.id}>
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-all p-5 border border-gray-100 cursor-pointer group"
                            >
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                                            <BookOpenIcon className="h-5 w-5 text-purple-500" />
                                            <h3 className="text-lg font-semibold text-gray-800">
                                                {topic.title}
                                            </h3>
                                            {getLevelBadge(topic.level)}
                                        </div>
                                        
                                        <p className="text-gray-500 text-sm line-clamp-2 mb-3">
                                            {topic.description || 'Tìm hiểu về chủ đề ngữ pháp này'}
                                        </p>
                                        
                                        {/* HIỂN THỊ SỐ LƯỢNG BÀI TẬP */}
                                        <div className="flex items-center gap-4 text-sm">
                                            <div className="flex items-center gap-1 text-gray-500">
                                                <DocumentTextIcon className="h-4 w-4" />
                                                <span>{topic.exercise_count || 0} bài tập</span>
                                            </div>
                                            {topic.progress?.completed && (
                                                <span className="text-green-600 text-xs bg-green-50 px-2 py-0.5 rounded-full">
                                                    ✓ Đã hoàn thành
                                                </span>
                                            )}
                                        </div>
                                        
                                        {getProgressBar(topic.progress)}
                                    </div>
                                    <ChevronRightIcon className="h-5 w-5 text-gray-400 flex-shrink-0 ml-2 group-hover:text-purple-500 group-hover:translate-x-1 transition-all" />
                                </div>
                            </motion.div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Grammar;