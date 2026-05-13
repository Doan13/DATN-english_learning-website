import React, { useState } from 'react';
import { PencilIcon, TrashIcon, PlusIcon, XMarkIcon, CheckIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const ExerciseManager = ({ topicId, exercises = [], onExercisesChange }) => {
    const [showForm, setShowForm] = useState(false);
    const [editingExercise, setEditingExercise] = useState(null);
    const [formData, setFormData] = useState({
        question: '',
        options: ['', '', '', ''],
        correct_answer: '',
        explanation: ''
    });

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

        const newExercise = {
            id: editingExercise ? editingExercise.id : Date.now(),
            question: formData.question,
            options: [...formData.options],
            correct_answer: formData.correct_answer,
            explanation: formData.explanation
        };

        let newExercises;
        if (editingExercise) {
            newExercises = exercises.map(ex => ex.id === editingExercise.id ? newExercise : ex);
        } else {
            newExercises = [...exercises, newExercise];
        }

        onExercisesChange(newExercises);
        toast.success(editingExercise ? 'Cập nhật bài tập thành công' : 'Thêm bài tập thành công');
        
        setShowForm(false);
        setEditingExercise(null);
        setFormData({
            question: '',
            options: ['', '', '', ''],
            correct_answer: '',
            explanation: ''
        });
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

    const handleDelete = (id, question) => {
        const shortQuestion = question.length > 40 ? question.substring(0, 40) + '...' : question;
        if (!window.confirm(`Xóa bài tập "${shortQuestion}"?`)) return;
        
        const newExercises = exercises.filter(ex => ex.id !== id);
        onExercisesChange(newExercises);
        toast.success('Đã xóa bài tập');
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

    return (
        <div className="border-t pt-4 mt-4">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                    📝 Bài tập ({exercises.length})
                </h3>
                {!showForm && (
                    <button
                        type="button"
                        onClick={() => setShowForm(true)}
                        className="text-sm bg-green-600 text-white px-3 py-1.5 rounded-lg hover:bg-green-700 transition flex items-center gap-1"
                    >
                        <PlusIcon className="h-4 w-4" /> Thêm bài tập
                    </button>
                )}
            </div>

            {/* Form thêm/sửa bài tập */}
            {showForm && (
                <div className="bg-gray-50 rounded-xl p-4 mb-4">
                    <div className="flex justify-between items-center mb-3">
                        <h4 className="font-medium text-gray-700">
                            {editingExercise ? 'Sửa bài tập' : 'Thêm bài tập mới'}
                        </h4>
                        <button
                            type="button"
                            onClick={handleCancel}
                            className="text-gray-400 hover:text-gray-600"
                        >
                            <XMarkIcon className="h-5 w-5" />
                        </button>
                    </div>
                    
                    <div className="space-y-3">
                        {/* Câu hỏi */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Câu hỏi <span className="text-red-500">*</span>
                            </label>
                            <textarea
                                name="question"
                                rows="2"
                                value={formData.question}
                                onChange={handleFormChange}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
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
                                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                                            placeholder={`Đáp án ${String.fromCharCode(65 + idx)}`}
                                            required
                                        />
                                        <button
                                            type="button"
                                            onClick={() => handleSetCorrectAnswer(opt)}
                                            className={`px-3 py-2 rounded-lg text-sm transition ${
                                                formData.correct_answer === opt
                                                    ? 'bg-green-500 text-white'
                                                    : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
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
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                                placeholder="Giải thích tại sao đáp án này đúng..."
                            />
                        </div>

                        <div className="flex gap-2 pt-2">
                            <button
                                type="button"
                                onClick={handleSubmit}
                                className="flex-1 bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 transition"
                            >
                                {editingExercise ? 'Cập nhật' : 'Thêm bài tập'}
                            </button>
                            <button
                                type="button"
                                onClick={handleCancel}
                                className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300 transition"
                            >
                                Hủy
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Danh sách bài tập */}
            {exercises.length > 0 && (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                    {exercises.map((exercise, idx) => (
                        <div key={exercise.id} className="bg-gray-50 rounded-lg p-3 hover:bg-gray-100 transition">
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-xs font-medium">
                                            {idx + 1}
                                        </span>
                                        <p className="font-medium text-gray-800 text-sm">{exercise.question}</p>
                                    </div>
                                    <div className="ml-8">
                                        <span className="text-xs text-green-600">Đáp án: {exercise.correct_answer}</span>
                                    </div>
                                </div>
                                <div className="flex gap-1 ml-2">
                                    <button
                                        type="button"
                                        onClick={() => handleEdit(exercise)}
                                        className="p-1.5 bg-blue-100 rounded-lg hover:bg-blue-200 transition"
                                        title="Sửa"
                                    >
                                        <PencilIcon className="h-3.5 w-3.5 text-blue-600" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleDelete(exercise.id, exercise.question)}
                                        className="p-1.5 bg-red-100 rounded-lg hover:bg-red-200 transition"
                                        title="Xóa"
                                    >
                                        <TrashIcon className="h-3.5 w-3.5 text-red-600" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ExerciseManager;