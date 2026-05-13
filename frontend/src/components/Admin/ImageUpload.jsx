import React, { useState, useRef } from 'react';
import { PhotoIcon, XMarkIcon, ArrowPathIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const ImageUpload = ({ onImageUpload, currentImage, onRemove }) => {
    const [uploading, setUploading] = useState(false);
    const [preview, setPreview] = useState(currentImage || '');
    const fileInputRef = useRef(null);

    const handleFileSelect = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Kiểm tra loại file
        if (!file.type.startsWith('image/')) {
            toast.error('Vui lòng chọn file ảnh');
            return;
        }

        // Kiểm tra kích thước (5MB)
        if (file.size > 5 * 1024 * 1024) {
            toast.error('Kích thước ảnh không được vượt quá 5MB');
            return;
        }

        // Preview ảnh trước khi upload
        const previewUrl = URL.createObjectURL(file);
        setPreview(previewUrl);
        setUploading(true);

        const formData = new FormData();
        formData.append('image', file);

        try {
            const response = await fetch('/api/upload/grammar/image', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: formData
            });

            const data = await response.json();
            
            if (data.success) {
                toast.success('Upload ảnh thành công!');
                onImageUpload(data.data.url);
            } else {
                toast.error(data.message || 'Upload thất bại');
                setPreview(currentImage || '');
            }
        } catch (error) {
            console.error('Upload error:', error);
            toast.error('Có lỗi xảy ra khi upload');
            setPreview(currentImage || '');
        } finally {
            setUploading(false);
        }
    };

    const handleRemove = () => {
        setPreview('');
        onRemove();
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    return (
        <div className="border-2 border-dashed border-gray-300 rounded-xl p-4 hover:border-purple-400 transition">
            <label className="block text-sm font-medium text-gray-700 mb-2">
                🖼️ Hình ảnh đại diện
            </label>
            
            {preview ? (
                <div className="relative inline-block">
                    <img 
                        src={preview} 
                        alt="Preview" 
                        className="max-h-48 rounded-lg shadow-md object-cover"
                    />
                    <div className="absolute top-2 right-2 flex gap-2">
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="p-1.5 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition"
                            title="Đổi ảnh"
                            disabled={uploading}
                        >
                            <ArrowPathIcon className="h-4 w-4" />
                        </button>
                        <button
                            type="button"
                            onClick={handleRemove}
                            className="p-1.5 bg-red-500 text-white rounded-full hover:bg-red-600 transition"
                            title="Xóa ảnh"
                        >
                            <XMarkIcon className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            ) : (
                <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="cursor-pointer flex flex-col items-center justify-center py-8 px-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-purple-400 transition"
                >
                    <PhotoIcon className="h-12 w-12 text-gray-400 mb-2" />
                    <p className="text-gray-500 text-sm">Click để chọn ảnh</p>
                    <p className="text-gray-400 text-xs mt-1">PNG, JPG, GIF, WEBP (tối đa 5MB)</p>
                </div>
            )}
            
            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
                disabled={uploading}
            />
            
            {uploading && (
                <div className="mt-2 flex items-center gap-2 text-sm text-blue-600">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                    Đang upload...
                </div>
            )}
        </div>
    );
};

export default ImageUpload;