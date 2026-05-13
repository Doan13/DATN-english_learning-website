import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
    PencilIcon, 
    TrashIcon, 
    PlusIcon, 
    ArrowLeftIcon, 
    XMarkIcon, 
    PhotoIcon, 
    MusicalNoteIcon,
    SpeakerWaveIcon,
    ChevronLeftIcon,
    ChevronRightIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import api from '../../services/api';  // Thêm import này

const AdminFlashcardManager = () => {
    const { setId } = useParams();
    const navigate = useNavigate();
    const [flashcards, setFlashcards] = useState([]);
    const [setInfo, setSetInfo] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingCard, setEditingCard] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 5,
        total: 0,
        totalPages: 0
    });
    const [formData, setFormData] = useState({
        term: '',
        definition: '',
        example_sentence: '',
        difficulty: 'medium',
        image_url: '',
        audio_url: ''
    });

    const imageInputRef = useRef(null);
    const audioInputRef = useRef(null);

    // ============================================
    // 1. LOAD DỮ LIỆU (CÓ PHÂN TRANG)
    // ============================================
    useEffect(() => {
        loadFlashcards();
        loadSetInfo();
    }, [setId, pagination.page]);

    const loadFlashcards = async () => {
        setLoading(true);
        try {
            const response = await fetch(`/api/admin/flashcards?setId=${setId}&page=${pagination.page}&limit=${pagination.limit}`, {
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
            });
            const data = await response.json();
            if (data.success) {
                setFlashcards(data.data);
                setPagination({
                    page: data.pagination.page,
                    limit: data.pagination.limit,
                    total: data.pagination.total,
                    totalPages: data.pagination.totalPages
                });
            }
        } catch (error) {
            console.error('Load flashcards error:', error);
            toast.error('Không thể tải flashcards');
        } finally {
            setLoading(false);
        }
    };

    const loadSetInfo = async () => {
        try {
            const response = await fetch(`/api/admin/vocabulary-sets/${setId}`, {
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
            });
            const data = await response.json();
            if (data.success) setSetInfo(data.data);
        } catch (error) {
            console.error('Load set info error:', error);
        }
    };

    // ============================================
    // 2. UPLOAD FILE
    // ============================================
    const uploadFile = async (file, type) => {
        const formData = new FormData();
        formData.append(type, file);

        // In ra URL để debug
        console.log('Uploading to:', `${api.defaults.baseURL}/upload/${type}`);
        const response = await fetch(`/api/upload/${type}`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` },
            body: formData
        });
        const data = await response.json();
        if (data.success) return data.data.url;
        throw new Error(data.message);
    };

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        if (!file.type.startsWith('image/')) {
            toast.error('Vui lòng chọn file ảnh');
            return;
        }
        
        if (file.size > 5 * 1024 * 1024) {
            toast.error('Kích thước ảnh không được vượt quá 5MB');
            return;
        }

        setUploading(true);
        toast.loading('Đang upload ảnh...', { id: 'upload' });
        
        try {
            const url = await uploadFile(file, 'image');
            setFormData(prev => ({ ...prev, image_url: url }));
            toast.success('Upload ảnh thành công', { id: 'upload' });
        } catch (error) {
            toast.error('Upload ảnh thất bại', { id: 'upload' });
        } finally {
            setUploading(false);
            e.target.value = '';
        }
    };

    const handleAudioUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        if (!file.type.startsWith('audio/')) {
            toast.error('Vui lòng chọn file âm thanh');
            return;
        }
        
        if (file.size > 10 * 1024 * 1024) {
            toast.error('Kích thước âm thanh không được vượt quá 10MB');
            return;
        }

        setUploading(true);
        toast.loading('Đang upload âm thanh...', { id: 'upload' });
        
        try {
            const url = await uploadFile(file, 'audio');
            setFormData(prev => ({ ...prev, audio_url: url }));
            toast.success('Upload âm thanh thành công', { id: 'upload' });
        } catch (error) {
            toast.error('Upload âm thanh thất bại', { id: 'upload' });
        } finally {
            setUploading(false);
            e.target.value = '';
        }
    };

    const handleRemoveImage = () => {
        setFormData(prev => ({ ...prev, image_url: '' }));
    };

    const handleRemoveAudio = () => {
        setFormData(prev => ({ ...prev, audio_url: '' }));
    };

    // ============================================
    // 3. THÊM, SỬA, XÓA FLASHCARD
    // ============================================
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!formData.term.trim()) {
            toast.error('Vui lòng nhập từ vựng');
            return;
        }
        
        if (!formData.definition.trim()) {
            toast.error('Vui lòng nhập định nghĩa');
            return;
        }

        try {
            const url = editingCard 
                ? `/api/admin/flashcards/${editingCard.id}`
                : '/api/admin/flashcards';
            
            const method = editingCard ? 'PUT' : 'POST';
            
            const response = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({
                    set_id: parseInt(setId),
                    term: formData.term,
                    definition: formData.definition,
                    example_sentence: formData.example_sentence || null,
                    difficulty: formData.difficulty,
                    image_url: formData.image_url || null,
                    audio_url: formData.audio_url || null
                })
            });
            
            const data = await response.json();
            if (data.success) {
                toast.success(editingCard ? 'Cập nhật thành công' : 'Thêm flashcard thành công');
                setShowForm(false);
                setEditingCard(null);
                setFormData({
                    term: '',
                    definition: '',
                    example_sentence: '',
                    difficulty: 'medium',
                    image_url: '',
                    audio_url: ''
                });
                // Reset về trang 1 để xem flashcard mới
                setPagination(prev => ({ ...prev, page: 1 }));
                loadFlashcards();
            } else {
                toast.error(data.message || 'Thao tác thất bại');
            }
        } catch (error) {
            console.error('Submit error:', error);
            toast.error('Có lỗi xảy ra');
        }
    };

    const handleEdit = (card) => {
        setEditingCard(card);
        setFormData({
            term: card.term,
            definition: card.definition,
            example_sentence: card.example_sentence || '',
            difficulty: card.difficulty || 'medium',
            image_url: card.image_url || '',
            audio_url: card.audio_url || ''
        });
        setShowForm(true);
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
                // Nếu trang hiện tại không còn dữ liệu, quay lại trang trước
                if (flashcards.length === 1 && pagination.page > 1) {
                    setPagination(prev => ({ ...prev, page: prev.page - 1 }));
                } else {
                    loadFlashcards();
                }
            } else {
                toast.error(data.message || 'Xóa thất bại');
            }
        } catch (error) {
            toast.error('Có lỗi xảy ra');
        }
    };

    const handleCancel = () => {
        setShowForm(false);
        setEditingCard(null);
        setFormData({
            term: '',
            definition: '',
            example_sentence: '',
            difficulty: 'medium',
            image_url: '',
            audio_url: ''
        });
    };

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= pagination.totalPages) {
            setPagination(prev => ({ ...prev, page: newPage }));
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const playAudio = (url) => {
        if (url) {
            const audio = new Audio(url);
            audio.play().catch(err => console.error('Play error:', err));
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

    if (loading && flashcards.length === 0) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate('/admin/vocabulary-sets')}
                        className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition group"
                    >
                        <ArrowLeftIcon className="h-5 w-5 text-gray-600 group-hover:text-blue-600 transition" />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">Quản lý Flashcards</h1>
                        <p className="text-gray-500 text-sm mt-1">
                            Bộ từ: <span className="font-medium text-blue-600">{setInfo?.name || 'Đang tải...'}</span>
                        </p>
                    </div>
                </div>
                
                {!showForm && (
                    <button
                        onClick={() => setShowForm(true)}
                        className="bg-blue-600 text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-blue-700 transition"
                    >
                        <PlusIcon className="h-5 w-5" />
                        Thêm flashcard
                    </button>
                )}
            </div>

            {/* Form thêm/sửa flashcard - HIỂN THỊ RIÊNG, KHÔNG CÓ DANH SÁCH BÊN DƯỚI */}
            {showForm && (
                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-bold text-gray-800">
                            {editingCard ? 'Sửa flashcard' : 'Thêm flashcard mới'}
                        </h2>
                        <button onClick={handleCancel} className="p-1 rounded-lg hover:bg-gray-100 transition">
                            <XMarkIcon className="h-6 w-6 text-gray-500" />
                        </button>
                    </div>
                    
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Form fields giữ nguyên... */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Từ vựng *</label>
                            <input
                                type="text"
                                value={formData.term}
                                onChange={(e) => setFormData({ ...formData, term: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-300 rounded-xl"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Định nghĩa *</label>
                            <textarea
                                rows="3"
                                value={formData.definition}
                                onChange={(e) => setFormData({ ...formData, definition: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-300 rounded-xl"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Câu ví dụ</label>
                            <textarea
                                rows="2"
                                value={formData.example_sentence}
                                onChange={(e) => setFormData({ ...formData, example_sentence: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-300 rounded-xl"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Độ khó</label>
                            <select
                                value={formData.difficulty}
                                onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-300 rounded-xl"
                            >
                                <option value="easy">Dễ</option>
                                <option value="medium">Trung bình</option>
                                <option value="hard">Khó</option>
                            </select>
                        </div>

                        {/* Upload ảnh */}
                        <div className="border rounded-xl p-4">
                            <label className="block text-sm font-medium mb-2">🖼️ Hình ảnh</label>
                            {formData.image_url && (
                                <div className="relative inline-block mb-3">
                                    <img src={formData.image_url} alt="Preview" className="max-h-32 rounded-lg" />
                                    <button type="button" onClick={handleRemoveImage} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 w-6 h-6">✕</button>
                                </div>
                            )}
                            <div className="flex items-center gap-3">
                                <label className="cursor-pointer bg-gray-100 px-4 py-2 rounded-lg text-sm">
                                    Chọn ảnh
                                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" disabled={uploading} />
                                </label>
                                <span className="text-xs text-gray-500">PNG, JPG, GIF (max 5MB)</span>
                            </div>
                        </div>

                        {/* Upload âm thanh */}
                        <div className="border rounded-xl p-4">
                            <label className="block text-sm font-medium mb-2">🎵 Âm thanh</label>
                            {formData.audio_url && (
                                <div className="flex items-center gap-2 mb-3">
                                    <audio controls src={formData.audio_url} className="h-10" />
                                    <button type="button" onClick={handleRemoveAudio} className="bg-red-100 text-red-600 px-2 py-1 rounded-lg text-sm">Xóa</button>
                                </div>
                            )}
                            <div className="flex items-center gap-3">
                                <label className="cursor-pointer bg-gray-100 px-4 py-2 rounded-lg text-sm">
                                    Chọn âm thanh
                                    <input type="file" accept="audio/*" onChange={handleAudioUpload} className="hidden" disabled={uploading} />
                                </label>
                                <span className="text-xs text-gray-500">MP3, WAV (max 10MB)</span>
                            </div>
                        </div>

                        <div className="flex gap-3 pt-4">
                            <button type="submit" className="flex-1 bg-blue-600 text-white py-2 rounded-xl hover:bg-blue-700">
                                {editingCard ? 'Cập nhật' : 'Thêm flashcard'}
                            </button>
                            <button type="button" onClick={handleCancel} className="flex-1 bg-gray-200 py-2 rounded-xl hover:bg-gray-300">
                                Hủy
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* DANH SÁCH FLASHCARDS - CÓ PHÂN TRANG */}
            {!showForm && (
                <>
                    <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b bg-gray-50">
                            <h3 className="font-semibold text-gray-700">
                                Danh sách flashcards ({pagination.total})
                            </h3>
                        </div>
                        
                        {flashcards.length === 0 ? (
                            <div className="p-12 text-center">
                                <div className="text-6xl mb-4">🃏</div>
                                <p className="text-gray-500">Chưa có flashcard nào trong bộ này.</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-gray-100">
                                {flashcards.map((card, idx) => (
                                    <div key={card.id} className="p-5 hover:bg-gray-50 transition">
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-2 flex-wrap">
                                                    <span className="w-7 h-7 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-sm font-medium">
                                                        {(pagination.page - 1) * pagination.limit + idx + 1}
                                                    </span>
                                                    <p className="font-medium text-gray-800 text-lg">{card.term}</p>
                                                    {getDifficultyBadge(card.difficulty)}
                                                    {card.audio_url && (
                                                        <button onClick={() => playAudio(card.audio_url)} className="text-gray-500 hover:text-blue-600">
                                                            <SpeakerWaveIcon className="h-4 w-4" />
                                                        </button>
                                                    )}
                                                </div>
                                                <div className="ml-9">
                                                    <p className="text-gray-600">{card.definition}</p>
                                                    {card.example_sentence && (
                                                        <p className="text-gray-400 text-sm italic mt-1">"{card.example_sentence}"</p>
                                                    )}
                                                    {card.image_url && (
                                                        <img src={card.image_url} alt={card.term} className="mt-2 max-h-20 rounded object-cover" />
                                                    )}
                                                </div>
                                            </div>
                                            <div className="flex gap-2 ml-4">
                                                <button onClick={() => handleEdit(card)} className="p-2 bg-blue-100 rounded-lg hover:bg-blue-200" title="Sửa">
                                                    <PencilIcon className="h-4 w-4 text-blue-600" />
                                                </button>
                                                <button onClick={() => handleDelete(card.id, card.term)} className="p-2 bg-red-100 rounded-lg hover:bg-red-200" title="Xóa">
                                                    <TrashIcon className="h-4 w-4 text-red-600" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Phân trang */}
                    {pagination.totalPages > 1 && (
                        <div className="flex justify-center items-center gap-2 p-4">
                            <button
                                onClick={() => handlePageChange(pagination.page - 1)}
                                disabled={pagination.page === 1}
                                className="p-2 border rounded-lg disabled:opacity-40 hover:bg-gray-50"
                            >
                                <ChevronLeftIcon className="h-5 w-5" />
                            </button>
                            
                            {renderPageNumbers().map(p => (
                                <button
                                    key={p}
                                    onClick={() => handlePageChange(p)}
                                    className={`px-3 py-1 rounded-lg ${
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
                                className="p-2 border rounded-lg disabled:opacity-40 hover:bg-gray-50"
                            >
                                <ChevronRightIcon className="h-5 w-5" />
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default AdminFlashcardManager;