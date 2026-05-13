import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const CreateVocabularySet = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        is_public: false
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
        setFormData({ ...formData, [e.target.name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!formData.name.trim()) {
            toast.error('Vui lòng nhập tên bộ từ vựng');
            return;
        }

        setLoading(true);
        try {
            const response = await fetch('/api/admin/vocabulary-sets', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify(formData)
            });
            const data = await response.json();
            
            if (data.success) {
                toast.success('Tạo bộ từ vựng thành công!');
                navigate('/admin/vocabulary-sets');
            } else {
                toast.error(data.message || 'Tạo thất bại');
            }
        } catch (error) {
            console.error('Create error:', error);
            toast.error('Có lỗi xảy ra');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto">
            <div className="flex items-center gap-4 mb-6">
                <button
                    onClick={() => navigate('/admin/vocabulary-sets')}
                    className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition group"
                >
                    <ArrowLeftIcon className="h-5 w-5 text-gray-600 group-hover:text-blue-600 transition" />
                </button>
                <h1 className="text-2xl font-bold text-gray-800">Thêm bộ từ vựng mới</h1>
            </div>

            <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm p-6 space-y-5">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Tên bộ từ vựng <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                        placeholder="Ví dụ: Basic English 101"
                        required
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Mô tả</label>
                    <textarea
                        name="description"
                        rows="3"
                        value={formData.description}
                        onChange={handleChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                        placeholder="Mô tả về bộ từ vựng..."
                    />
                </div>

                <div className="flex items-center gap-3">
                    <input
                        type="checkbox"
                        name="is_public"
                        checked={formData.is_public}
                        onChange={handleChange}
                        className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                    />
                    <label className="text-sm text-gray-700">
                        Công khai (cho phép người khác học cùng)
                    </label>
                </div>

                <div className="flex gap-3 pt-4">
                    <button
                        type="submit"
                        disabled={loading}
                        className="flex-1 bg-blue-600 text-white py-2 rounded-xl hover:bg-blue-700 transition disabled:opacity-50"
                    >
                        {loading ? 'Đang tạo...' : 'Tạo bộ từ vựng'}
                    </button>
                    <button
                        type="button"
                        onClick={() => navigate('/admin/vocabulary-sets')}
                        className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-xl hover:bg-gray-300 transition"
                    >
                        Hủy
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CreateVocabularySet;