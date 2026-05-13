import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { flashcardService } from '../services/flashcardService';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

const CreateSet = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    isPublic: false
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error('Vui lòng nhập tên bộ từ vựng');
      return;
    }
    
    setLoading(true);
    try {
      const response = await flashcardService.createSet(formData);
      if (response.success) {
        toast.success('Tạo bộ từ vựng thành công!');
        navigate(`/study/${response.data.id}`);
      }
    } catch (error) {
      toast.error('Có lỗi xảy ra');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto"
    >
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Tạo bộ từ vựng mới</h1>
      
      <form onSubmit={handleSubmit} className="card space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tên bộ từ vựng <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            className="input-field"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Ví dụ: Basic English 1"
            required
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Mô tả
          </label>
          <textarea
            className="input-field"
            rows="4"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Mô tả về bộ từ vựng này..."
          />
        </div>
        
        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            id="isPublic"
            className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
            checked={formData.isPublic}
            onChange={(e) => setFormData({ ...formData, isPublic: e.target.checked })}
          />
          <label htmlFor="isPublic" className="text-sm text-gray-700">
            Công khai (cho phép người khác học cùng)
          </label>
        </div>
        
        <div className="flex gap-4 pt-4">
          <button
            type="submit"
            disabled={loading}
            className="btn-primary flex-1 disabled:opacity-50"
          >
            {loading ? 'Đang tạo...' : 'Tạo bộ từ vựng'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/my-sets')}
            className="btn-secondary flex-1"
          >
            Hủy
          </button>
        </div>
      </form>
    </motion.div>
  );
};

export default CreateSet;