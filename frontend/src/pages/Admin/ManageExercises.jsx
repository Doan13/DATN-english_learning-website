import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PencilIcon, TrashIcon, PlusIcon, ArrowLeftIcon, XMarkIcon, CheckIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const ManageExercises = () => {
    const { topicId } = useParams();
    const navigate = useNavigate();
    const [exercises, setExercises] = useState([]);
    const [topicName, setTopicName] = useState('');
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingExercise, setEditingExercise] = useState(null);
    const [formData, setFormData] = useState({
        question: '',
        options: ['', '', '', ''],
        correct_answer: '',
        explanation: ''
    });

    useEffect(() => {
        loadExercises();
        loadTopicInfo();
    }, [topicId]);

    const loadExercises = async () => {
        try {
            const response = await fetch(`/api/admin/grammar/topics/${topicId}/exercises`, {
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
            });
            const data = await response.json();
            if (data.success) {
                setExercises(data.data);
            }
        } catch (error) {
            console.error('Load exercises error:', error);
            toast.error('Không thể tải bài tập');
        } finally {
            setLoading(false);
        }
    };

    const loadTopicInfo = async () => {
        try {
            const response = await fetch(`/api/admin/grammar/topics/${topicId}`, {
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
            });
            const data = await response.json();
            if (data.success) setTopicName(data.data.title);
        } catch (error) {
            console.error('Load topic error:', error);
        }
    };

    const handleFormChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleOptionChange = (index, value) => {
        const newOptions = [...formData.options];
        newOptions[index] = value;
        setFormData({ ...formData, options: newOptions });
    };

    const handleSetCorrectAnswer = (answer) => {
        setFormData({ ...formData, correct_answer: answer });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!formData.question.trim()) {
            toast.error('Vui lòng nhập câu hỏi');
            return;
        }
        
        if (formData.options.some(opt => !opt.trim())) {
            toast.error('Vui lòng nhập đầy đủ 4 đáp án');
            return;
        }
        
        if (!formData.correct_answer.trim()) {
            toast.error('Vui lòng chọn đáp án đúng');
            return;
        }

        try {
            const url = editingExercise 
                ? `/api/admin/grammar/exercises/${editingExercise.id}`
                : '/api/admin/grammar/exercises';
            
            const method = editingExercise ? 'PUT' : 'POST';
            
            const response = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({
                    topic_id: parseInt(topicId),
                    question: formData.question,
                    options: formData.options,
                    correct_answer: formData.correct_answer,
                    explanation: formData.explanation
                })
            });
            
            const data = await response.json();
            if (data.success) {
                toast.success(editingExercise ? 'Cập nhật thành công' : 'Thêm bài tập thành công');
                setShowForm(false);
                setEditingExercise(null);
                setFormData({
                    question: '',
                    options: ['', '', '', ''],
                    correct_answer: '',
                    explanation: ''
                });
                loadExercises(); // Tải lại danh sách
            } else {
                toast.error(data.message || 'Có lỗi xảy ra');
            }
        } catch (error) {
            console.error('Submit error:', error);
            toast.error('Có lỗi xảy ra');
        }
    };

    const handleEdit = (exercise) => {
        setEditingExercise(exercise);
        setFormData({
            question: exercise.question,
            options: exercise.options || ['', '', '', ''],
            correct_answer: exercise.correct_answer,
            explanation: exercise.explanation || ''
        });
        setShowForm(true);
    };

    const handleDelete = async (id, question) => {
        const shortQuestion = question.length > 50 ? question.substring(0, 50) + '...' : question;
        if (!window.confirm(`Xóa bài tập "${shortQuestion}"?`)) return;
        
        try {
            const response = await fetch(`/api/admin/grammar/exercises/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
            });
            const data = await response.json();
            if (data.success) {
                toast.success('Đã xóa bài tập');
                loadExercises(); // Tải lại danh sách
            } else {
                toast.error(data.message || 'Xóa thất bại');
            }
        } catch (error) {
            console.error('Delete error:', error);
            toast.error('Có lỗi xảy ra');
        }
    };

    const handleCancel = () => {
        setShowForm(false);
        setEditingExercise(null);
        setFormData({
            question: '',
            options: ['', '', '', ''],
            correct_answer: '',
            explanation: ''
        });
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
            <div className="flex items-center gap-4">
                <button
                    onClick={() => navigate('/admin/grammar')}
                    className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition"
                >
                    <ArrowLeftIcon className="h-5 w-5 text-gray-600" />
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Quản lý bài tập</h1>
                    <p className="text-gray-500 text-sm mt-1">
                        Chủ đề: <span className="font-medium text-purple-600">{topicName}</span>
                    </p>
                </div>
            </div>

            {/* Nút thêm bài tập */}
            {!showForm && (
                <div className="flex justify-end">
                    <button
                        onClick={() => setShowForm(true)}
                        className="bg-purple-600 text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-purple-700 transition"
                    >
                        <PlusIcon className="h-5 w-5" />
                        Thêm bài tập
                    </button>
                </div>
            )}

            {/* Form thêm/sửa bài tập */}
            {showForm && (
                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-bold text-gray-800">
                            {editingExercise ? 'Sửa bài tập' : 'Thêm bài tập mới'}
                        </h2>
                        <button
                            onClick={handleCancel}
                            className="p-1 rounded-lg hover:bg-gray-100 transition"
                        >
                            <XMarkIcon className="h-6 w-6 text-gray-500" />
                        </button>
                    </div>
                    
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Câu hỏi */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Câu hỏi <span className="text-red-500">*</span>
                            </label>
                            <textarea
                                name="question"
                                rows="3"
                                value={formData.question}
                                onChange={handleFormChange}
                                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500"
                                placeholder="Nhập câu hỏi..."
                                required
                            />
                        </div>

                        {/* 4 đáp án */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Đáp án <span className="text-red-500">*</span>
                            </label>
                            <div className="space-y-2">
                                {formData.options.map((opt, idx) => (
                                    <div key={idx} className="flex items-center gap-2">
                                        <span className="w-8 text-gray-500 font-medium">
                                            {String.fromCharCode(65 + idx)}.
                                        </span>
                                        <input
                                            type="text"
                                            value={opt}
                                            onChange={(e) => handleOptionChange(idx, e.target.value)}
                                            className="flex-1 px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500"
                                            placeholder={`Đáp án ${String.fromCharCode(65 + idx)}`}
                                            required
                                        />
                                        <button
                                            type="button"
                                            onClick={() => handleSetCorrectAnswer(opt)}
                                            className={`px-3 py-2 rounded-xl text-sm transition ${
                                                formData.correct_answer === opt
                                                    ? 'bg-green-500 text-white'
                                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                            }`}
                                        >
                                            {formData.correct_answer === opt ? (
                                                <CheckIcon className="h-4 w-4" />
                                            ) : (
                                                'Chọn'
                                            )}
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Đáp án đúng hiển thị */}
                        {formData.correct_answer && (
                            <div className="text-sm text-green-600 bg-green-50 p-2 rounded-lg">
                                ✅ Đáp án đúng: <span className="font-medium">{formData.correct_answer}</span>
                            </div>
                        )}

                        {/* Giải thích */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Giải thích (không bắt buộc)
                            </label>
                            <textarea
                                name="explanation"
                                rows="2"
                                value={formData.explanation}
                                onChange={handleFormChange}
                                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500"
                                placeholder="Giải thích tại sao đáp án này đúng..."
                            />
                        </div>

                        <div className="flex gap-3 pt-4">
                            <button
                                type="submit"
                                className="flex-1 bg-purple-600 text-white py-2 rounded-xl hover:bg-purple-700 transition"
                            >
                                {editingExercise ? 'Cập nhật' : 'Thêm bài tập'}
                            </button>
                            <button
                                type="button"
                                onClick={handleCancel}
                                className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-xl hover:bg-gray-300 transition"
                            >
                                Hủy
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Danh sách bài tập */}
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b bg-gray-50">
                    <h3 className="font-semibold text-gray-700">
                        Danh sách bài tập ({exercises.length})
                    </h3>
                </div>
                
                {exercises.length === 0 ? (
                    <div className="p-12 text-center">
                        <div className="text-6xl mb-4">📝</div>
                        <p className="text-gray-500">Chưa có bài tập nào.</p>
                        {!showForm && (
                            <button
                                onClick={() => setShowForm(true)}
                                className="mt-4 text-purple-600 hover:text-purple-700"
                            >
                                + Thêm bài tập đầu tiên
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="divide-y divide-gray-100">
                        {exercises.map((exercise, idx) => (
                            <div key={exercise.id} className="p-5 hover:bg-gray-50 transition">
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-2">
                                            <span className="w-7 h-7 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-sm font-medium">
                                                {idx + 1}
                                            </span>
                                            <p className="font-medium text-gray-800">
                                                {exercise.question}
                                            </p>
                                        </div>
                                        <div className="ml-9 space-y-1">
                                            <div className="text-sm text-gray-500">
                                                Đáp án đúng: <span className="text-green-600 font-medium">{exercise.correct_answer}</span>
                                            </div>
                                            {exercise.explanation && (
                                                <div className="text-sm text-gray-400">
                                                    Giải thích: {exercise.explanation}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex gap-2 ml-4">
                                        <button
                                            onClick={() => handleEdit(exercise)}
                                            className="p-2 bg-blue-100 rounded-lg hover:bg-blue-200 transition"
                                            title="Sửa"
                                        >
                                            <PencilIcon className="h-4 w-4 text-blue-600" />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(exercise.id, exercise.question)}
                                            className="p-2 bg-red-100 rounded-lg hover:bg-red-200 transition"
                                            title="Xóa"
                                        >
                                            <TrashIcon className="h-4 w-4 text-red-600" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ManageExercises;