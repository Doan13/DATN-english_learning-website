import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { flashcardService } from '../services/flashcardService';
import toast from 'react-hot-toast';

const EditFlashcard = () => {
  const { flashcardId } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    term: '',
    definition: '',
    example_sentence: '',
    difficulty: 'medium',
    image_url: '',
    audio_url: ''
  });
  const [imageFile, setImageFile] = useState(null);
  const [audioFile, setAudioFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [audioPreview, setAudioPreview] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    loadFlashcard();
  }, [flashcardId]);

  const loadFlashcard = async () => {
    try {
      const res = await flashcardService.getFlashcardById(flashcardId);
      if (res.success) {
        const fc = res.data;
        setFormData({
          term: fc.term || '',
          definition: fc.definition || '',
          example_sentence: fc.example_sentence || '',
          difficulty: fc.difficulty || 'medium',
          image_url: fc.image_url || '',
          audio_url: fc.audio_url || ''
        });
        setImagePreview(fc.image_url || '');
        setAudioPreview(fc.audio_url || '');
      } else {
        toast.error('Không tìm thấy flashcard');
        navigate(-1);
      }
    } catch (error) {
      console.error(error);
      toast.error('Lỗi tải dữ liệu');
      navigate(-1);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleAudioChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAudioFile(file);
      setAudioPreview(URL.createObjectURL(file));
    }
  };

  const uploadFileIfNeeded = async () => {
    let newImageUrl = formData.image_url;
    let newAudioUrl = formData.audio_url;

    if (imageFile) {
      setUploading(true);
      try {
        const res = await flashcardService.uploadFile(imageFile, 'image');
        if (res.success) newImageUrl = res.data.url;
        else toast.error('Upload ảnh thất bại');
      } catch (err) {
        toast.error('Lỗi upload ảnh');
      }
    }

    if (audioFile) {
      setUploading(true);
      try {
        const res = await flashcardService.uploadFile(audioFile, 'audio');
        if (res.success) newAudioUrl = res.data.url;
        else toast.error('Upload âm thanh thất bại');
      } catch (err) {
        toast.error('Lỗi upload âm thanh');
      }
    }
    setUploading(false);
    return { imageUrl: newImageUrl, audioUrl: newAudioUrl };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { imageUrl, audioUrl } = await uploadFileIfNeeded();
      const updatePayload = {
        term: formData.term,
        definition: formData.definition,
        example_sentence: formData.example_sentence || null,
        difficulty: formData.difficulty,
        image_url: imageUrl,
        audio_url: audioUrl
      };
      const res = await flashcardService.updateFlashcard(flashcardId, updatePayload);
      if (res.success) {
        toast.success('Cập nhật thành công');
        navigate(-1);
      } else {
        toast.error(res.message || 'Cập nhật thất bại');
      }
    } catch (error) {
      console.error(error);
      toast.error('Có lỗi xảy ra');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="text-center py-10">Đang tải...</div>;

  return (
    <div className="max-w-2xl mx-auto p-4">
      <button onClick={() => navigate(-1)} className="text-blue-600 hover:underline mb-4 inline-block">
        ← Quay lại
      </button>
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h1 className="text-2xl font-bold mb-6">Sửa flashcard</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Từ vựng *</label>
            <input type="text" name="term" value={formData.term} onChange={handleChange} className="input-field" required />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Định nghĩa *</label>
            <textarea name="definition" rows="3" value={formData.definition} onChange={handleChange} className="input-field" required />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Câu ví dụ</label>
            <textarea name="example_sentence" rows="2" value={formData.example_sentence} onChange={handleChange} className="input-field" placeholder="Câu ví dụ (không bắt buộc)" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Độ khó</label>
            <select name="difficulty" value={formData.difficulty} onChange={handleChange} className="input-field">
              <option value="easy">Dễ</option>
              <option value="medium">Trung bình</option>
              <option value="hard">Khó</option>
            </select>
          </div>

          {/* Hình ảnh */}
<div className="border-2 border-dashed border-gray-300 rounded-xl p-4 hover:border-blue-400 transition">
  <label className="block font-medium mb-2 text-gray-700">🖼️ Hình ảnh</label>
  
  {imagePreview ? (
    <div className="relative mb-3 inline-block">
      <img src={imagePreview} alt="preview" className="max-h-32 rounded-lg shadow" />
      <button
        type="button"
        onClick={handleRemoveImage}
        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600 transition"
      >
        ✕
      </button>
    </div>
  ) : (
    <div className="mb-2 text-gray-400 text-sm">Chưa có ảnh</div>
  )}
  
  <div className="flex items-center gap-3">
    <label className="cursor-pointer bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded-lg text-sm font-medium transition flex items-center gap-1">
      📁 Chọn ảnh
      <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
    </label>
    <span className="text-xs text-gray-500">
      {imageFile ? imageFile.name : (formData.image_url ? 'Đã có ảnh cũ, chọn ảnh mới để thay thế' : 'Để trống nếu không thay đổi')}
    </span>
  </div>
</div>

{/* Âm thanh */}
<div className="border-2 border-dashed border-gray-300 rounded-xl p-4 hover:border-blue-400 transition">
  <label className="block font-medium mb-2 text-gray-700">🎵 Âm thanh</label>
  
  {audioPreview && (
    <div className="relative mb-3">
      <audio controls src={audioPreview} className="w-full max-h-12" />
      <button
        type="button"
        onClick={handleRemoveAudio}
        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600 transition"
      >
        ✕
      </button>
    </div>
  )}
  
  <div className="flex items-center gap-3">
    <label className="cursor-pointer bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded-lg text-sm font-medium transition flex items-center gap-1">
      🎤 Chọn âm thanh
      <input type="file" accept="audio/*" onChange={handleAudioChange} className="hidden" />
    </label>
    <span className="text-xs text-gray-500">
      {audioFile ? audioFile.name : (formData.audio_url ? 'Đã có audio cũ, chọn file mới để thay thế' : 'Để trống nếu không thay đổi')}
    </span>
  </div>
</div>

          <div className="flex gap-3 pt-4">
            <button type="submit" disabled={submitting || uploading} className="btn-primary flex-1 disabled:opacity-50">
              {submitting || uploading ? 'Đang xử lý...' : 'Cập nhật'}
            </button>
            <button type="button" onClick={() => navigate(-1)} className="btn-secondary flex-1">
              Hủy
            </button>
          </div>
        </form>
      </div>


    </div>
    
  );
};

export default EditFlashcard;