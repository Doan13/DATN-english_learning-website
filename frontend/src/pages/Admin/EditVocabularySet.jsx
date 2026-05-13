import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const EditVocabularySet = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        is_public: false
    });
    const [loading, setLoading] = useState(false);
    const [initialLoading, setInitialLoading] = useState(true);

    useEffect(() => {
        loadSet();
    }, [id]);

    const loadSet = async () => {
        try {
            const response = await fetch(`/api/admin/vocabulary-sets/${id}`, {
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
            });
            const data = await response.json();
            if (data.success) {
                setFormData({
                    name: data.data.name,
                    description: data.data.description || '',
                    is_public: data.data.is_public === 1
                });
            } else {
                toast.error('Không tìm thấy bộ từ vựng');
                navigate('/admin/vocabulary-sets');
            }
        } catch (error) {
            console.error('Load set error:', error);
            toast.error('Có lỗi xảy ra');
            navigate('/admin/vocabulary-sets');
        } finally {
            setInitialLoading(false);
        }
    };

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
            const response = await fetch(`/api/admin/vocabulary-sets/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify(formData)
            });
            const data = await response.json();
            
            if (data.success) {
                toast.success('Cập nhật thành công!');
                navigate('/admin/vocabulary-sets');
            } else {
                toast.error(data.message || 'Cập nhật thất bại');
            }
        } catch (error) {
            console.error('Update error:', error);
            toast.error('Có lỗi xảy ra');
        } finally {
            setLoading(false);
        }
    };

    if (initialLoading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto">
            <div className="flex items-center gap-4 mb-6">
                <button
                    onClick={() => navigate('/admin/vocabulary-sets')}
                    className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition group"
                >
                    <ArrowLeftIcon className="h-5 w-5 text-gray-600 group-hover:text-blue-600 transition" />
                </button>
                <h1 className="text-2xl font-bold text-gray-800">Sửa bộ từ vựng</h1>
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
                        className="w-full px-4 py-2 border border-gray-300 rounded-xl"
                    />
                </div>

                <div className="flex items-center gap-3">
                    <input
                        type="checkbox"
                        name="is_public"
                        checked={formData.is_public}
                        onChange={handleChange}
                        className="w-4 h-4 text-blue-600 rounded"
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
                        {loading ? 'Đang lưu...' : 'Lưu thay đổi'}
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

export default EditVocabularySet;