import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import RichTextEditor from '../../components/Admin/RichTextEditor';
import ImageUpload from '../../components/Admin/ImageUpload';
import ExerciseManager from '../../components/Admin/ExerciseManager';
import toast from 'react-hot-toast';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
const EditGrammar = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        title: '',
        level: 'beginner',
        description: '',
        content_html: '',
        featured_image: ''
    });
    const [exercises, setExercises] = useState([]);
    const [loading, setLoading] = useState(false);
    const [initialLoading, setInitialLoading] = useState(true);

    useEffect(() => {
        loadTopic();
    }, [id]);

    const loadTopic = async () => {
        try {
            const response = await fetch(`/api/admin/grammar/topics/${id}`, {
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
            });
            const data = await response.json();
            
            if (data.success) {
                setFormData({
                    title: data.data.title,
                    level: data.data.level,
                    description: data.data.description || '',
                    content_html: data.data.content_html || '',
                    featured_image: data.data.featured_image || ''
                });
                setExercises(data.data.exercises || []);
            } else {
                toast.error('Không tìm thấy bài học');
                navigate('/admin/grammar');
            }
        } catch (error) {
            console.error('Load topic error:', error);
            toast.error('Có lỗi xảy ra');
            navigate('/admin/grammar');
        } finally {
            setInitialLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleImageUpload = (url) => {
        setFormData({ ...formData, featured_image: url });
    };

    const handleImageRemove = () => {
        setFormData({ ...formData, featured_image: '' });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!formData.title.trim()) {
            toast.error('Vui lòng nhập tiêu đề');
            return;
        }
        
        if (!formData.content_html.trim()) {
            toast.error('Vui lòng nhập nội dung');
            return;
        }

        setLoading(true);
        try {
            const response = await fetch(`/api/admin/grammar/topics/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({
                    ...formData,
                    exercises: exercises
                })
            });
            const data = await response.json();
            
            if (data.success) {
                toast.success('Cập nhật thành công!');
                navigate('/admin/grammar');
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
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto">
            <div className="flex items-center gap-4 mb-6">
                <button
        onClick={() => navigate('/admin/grammar')}
        className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition group"
        title="Quay lại"
    >
        <ArrowLeftIcon className="h-5 w-5 text-gray-600 group-hover:text-purple-600 transition" />
    </button>
                <h1 className="text-2xl font-bold text-gray-800">Sửa bài học ngữ pháp</h1>
            </div>

            <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm p-6 space-y-5">
                {/* Tiêu đề */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Tiêu đề <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="text"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500"
                        required
                    />
                </div>

                {/* Cấp độ */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Cấp độ</label>
                    <select
                        name="level"
                        value={formData.level}
                        onChange={handleChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-xl"
                    >
                        <option value="beginner">🌱 Sơ cấp (Beginner)</option>
                        <option value="intermediate">📖 Trung cấp (Intermediate)</option>
                        <option value="advanced">🎓 Nâng cao (Advanced)</option>
                    </select>
                </div>

                {/* Mô tả ngắn */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Mô tả ngắn</label>
                    <textarea
                        name="description"
                        rows="2"
                        value={formData.description}
                        onChange={handleChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-xl"
                        placeholder="Mô tả ngắn hiển thị ở trang danh sách..."
                    />
                </div>

                {/* Hình ảnh đại diện */}
                <ImageUpload
                    onImageUpload={handleImageUpload}
                    currentImage={formData.featured_image}
                    onRemove={handleImageRemove}
                />

                {/* Nội dung chi tiết */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Nội dung chi tiết <span className="text-red-500">*</span>
                    </label>
                    <RichTextEditor
                        value={formData.content_html}
                        onChange={(value) => setFormData({ ...formData, content_html: value })}
                    />
                </div>

                {/* Quản lý bài tập tích hợp */}
                <ExerciseManager
                    topicId={id}
                    exercises={exercises}
                    onExercisesChange={setExercises}
                />

                {/* Buttons */}
                <div className="flex gap-4 pt-4">
                    <button
                        type="submit"
                        disabled={loading}
                        className="flex-1 bg-purple-600 text-white py-3 rounded-xl font-medium hover:bg-purple-700 transition disabled:opacity-50"
                    >
                        {loading ? 'Đang lưu...' : 'Lưu thay đổi'}
                    </button>
                    <button
                        type="button"
                        onClick={() => navigate('/admin/grammar')}
                        className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-xl font-medium hover:bg-gray-300 transition"
                    >
                        Hủy
                    </button>
                </div>
            </form>
        </div>
    );
};

export default EditGrammar;