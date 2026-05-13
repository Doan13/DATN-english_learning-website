import React, { useRef, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import TextAlign from '@tiptap/extension-text-align';
import {
  PhotoIcon,
  LinkIcon,
  ArrowPathIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const RichTextEditor = ({ value, onChange, placeholder = 'Nhập nội dung...' }) => {
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);

  // Hàm upload ảnh lên server
  const uploadImage = async (file) => {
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
        return data.data.url;
      } else {
        throw new Error(data.message || 'Upload failed');
      }
    } catch (error) {
      console.error('Upload error:', error);
      throw error;
    }
  };

  // Xử lý khi chọn ảnh từ máy tính
  const handleImageUpload = async (event, editorInstance) => {
    const file = event.target.files[0];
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
      const imageUrl = await uploadImage(file);
      
      // Chèn ảnh vào editor
      editorInstance.chain().focus().setImage({ 
        src: imageUrl,
        alt: 'Hình ảnh',
        title: 'Hình ảnh minh họa'
      }).run();
      
      toast.success('Đã chèn ảnh thành công', { id: 'upload' });
    } catch (error) {
      toast.error('Upload ảnh thất bại', { id: 'upload' });
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  // Xử lý chèn link
  const handleSetLink = (editorInstance) => {
    const url = window.prompt('Nhập URL:');
    if (url) {
      editorInstance.chain().focus().setLink({ href: url }).run();
    }
  };

  // Cập nhật kích thước ảnh
  const updateImageSize = (editorInstance, width) => {
    if (!selectedImage) return;
    
    editorInstance.chain().focus().updateAttributes('image', { 
      width: width,
      height: 'auto'
    }).run();
    
    setSelectedImage({ ...selectedImage, width });
    toast.success(`Đã đặt kích thước ${width}px`);
  };

  // Xóa ảnh
  const deleteImage = (editorInstance) => {
    if (!selectedImage) return;
    
    editorInstance.chain().focus().deleteSelection().run();
    setSelectedImage(null);
    toast.success('Đã xóa ảnh');
  };

  const editor = useEditor({
    extensions: [
      StarterKit,
      Image.configure({
        inline: false,
        allowBase64: false,
      }),
      Link.configure({ 
        openOnClick: false,
        HTMLAttributes: {
          target: '_blank',
          rel: 'noopener noreferrer',
        },
      }),
      TextAlign.configure({
        types: ['heading', 'paragraph', 'image'],
        alignments: ['left', 'center', 'right'],
      }),
    ],
    content: value,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    onSelectionUpdate: ({ editor }) => {
      // Lấy thông tin ảnh đang được chọn
      const { state } = editor;
      const { selection } = state;
      const node = selection.$from.node();
      
      if (node.type.name === 'image') {
        setSelectedImage({
          src: node.attrs.src,
          width: node.attrs.width || 'auto',
          height: node.attrs.height || 'auto',
        });
      } else {
        setSelectedImage(null);
      }
    },
    editorProps: {
      attributes: {
        class: 'prose prose-sm max-w-none focus:outline-none min-h-[350px] p-4',
      },
    },
  });

  if (!editor) {
    return <div className="h-[400px] bg-gray-100 animate-pulse rounded-xl"></div>;
  }

  const isImageSelected = selectedImage !== null;

  return (
    <div className="border rounded-xl overflow-hidden bg-white">
      {/* Toolbar */}
      <div className="border-b p-2 flex flex-wrap gap-1 bg-gray-50">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`p-1.5 rounded ${editor.isActive('bold') ? 'bg-gray-300' : 'hover:bg-gray-200'}`}
        >
          <strong>B</strong>
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`p-1.5 rounded ${editor.isActive('italic') ? 'bg-gray-300' : 'hover:bg-gray-200'}`}
        >
          <em>I</em>
        </button>

        <div className="w-px h-6 bg-gray-300 mx-1"></div>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`p-1.5 rounded ${editor.isActive('bulletList') ? 'bg-gray-300' : 'hover:bg-gray-200'}`}
        >
          • List
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={`p-1.5 rounded ${editor.isActive('orderedList') ? 'bg-gray-300' : 'hover:bg-gray-200'}`}
        >
          1. List
        </button>

        <div className="w-px h-6 bg-gray-300 mx-1"></div>

        <button
          type="button"
          onClick={() => editor.chain().focus().setTextAlign('left').run()}
          className={`p-1.5 rounded ${editor.isActive({ textAlign: 'left' }) ? 'bg-gray-300' : 'hover:bg-gray-200'}`}
          title="Căn trái"
        >
          ⬅️
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().setTextAlign('center').run()}
          className={`p-1.5 rounded ${editor.isActive({ textAlign: 'center' }) ? 'bg-gray-300' : 'hover:bg-gray-200'}`}
          title="Căn giữa"
        >
          ⬅️➡️
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().setTextAlign('right').run()}
          className={`p-1.5 rounded ${editor.isActive({ textAlign: 'right' }) ? 'bg-gray-300' : 'hover:bg-gray-200'}`}
          title="Căn phải"
        >
          ➡️
        </button>

        <div className="w-px h-6 bg-gray-300 mx-1"></div>

        {/* Upload ảnh */}
        <div className="relative">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={(e) => handleImageUpload(e, editor)}
            className="hidden"
            disabled={uploading}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-1.5 rounded hover:bg-gray-200 transition"
            disabled={uploading}
          >
            {uploading ? (
              <ArrowPathIcon className="h-5 w-5 animate-spin" />
            ) : (
              <PhotoIcon className="h-5 w-5" />
            )}
          </button>
        </div>

        {/* Link */}
        <button
          type="button"
          onClick={() => handleSetLink(editor)}
          className={`p-1.5 rounded hover:bg-gray-200 transition ${editor.isActive('link') ? 'bg-gray-300' : ''}`}
        >
          <LinkIcon className="h-5 w-5" />
        </button>

        <div className="w-px h-6 bg-gray-300 mx-1"></div>
        
        <select
          onChange={(e) => {
            const value = e.target.value;
            if (value === 'paragraph') {
              editor.chain().focus().setParagraph().run();
            } else if (value) {
              editor.chain().focus().toggleHeading({ level: parseInt(value) }).run();
            }
          }}
          className="text-sm border rounded px-2 py-1 bg-white"
          value={editor.isActive('heading') ? editor.getAttributes('heading').level : 'paragraph'}
        >
          <option value="paragraph">Đoạn văn</option>
          <option value="1">Heading 1</option>
          <option value="2">Heading 2</option>
          <option value="3">Heading 3</option>
        </select>
      </div>

      {/* Image Controls - Hiển thị khi chọn ảnh */}
      {isImageSelected && (
        <div className="border-b p-3 bg-blue-50 flex flex-wrap items-center gap-3">
          <span className="text-sm font-medium text-blue-700">🖼️ Đang chọn ảnh:</span>
          
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-600">Kích thước:</span>
            <select
              value={selectedImage?.width || '400'}
              onChange={(e) => updateImageSize(editor, e.target.value)}
              className="text-sm border border-gray-300 rounded-lg px-2 py-1 bg-white"
            >
              <option value="200">Nhỏ (200px)</option>
              <option value="400">Vừa (400px)</option>
              <option value="600">Lớn (600px)</option>
              <option value="800">Rất lớn (800px)</option>
              <option value="1000">Full width (1000px)</option>
              
            </select>
            
          </div>
          
          <div className="flex items-center gap-1">
            <span className="text-xs text-gray-600">Căn chỉnh:</span>
            <button
              type="button"
              onClick={() => editor.chain().focus().setTextAlign('left').run()}
              className="p-1 px-2 rounded text-sm bg-gray-200 hover:bg-gray-300"
            >
              Trái
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().setTextAlign('center').run()}
              className="p-1 px-2 rounded text-sm bg-gray-200 hover:bg-gray-300"
            >
              Giữa
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().setTextAlign('right').run()}
              className="p-1 px-2 rounded text-sm bg-gray-200 hover:bg-gray-300"
            >
              Phải
            </button>
          </div>

          <button
            onClick={() => deleteImage(editor)}
            className="p-1.5 rounded bg-red-100 text-red-600 hover:bg-red-200 transition ml-auto flex items-center gap-1"
          >
            <TrashIcon className="h-4 w-4" />
            <span className="text-sm">Xóa ảnh</span>
          </button>
        </div>
      )}
      
      {/* Editor content */}
      <EditorContent editor={editor} className="min-h-[350px]" />
      
      <style>{`
        .ProseMirror {
          min-height: 350px;
          outline: none;
        }
        .ProseMirror img {
          max-width: 100%;
          height: auto;
          cursor: pointer;
          border-radius: 8px;
          transition: all 0.2s;
        }
        .ProseMirror img:hover {
          box-shadow: 0 0 0 2px #8b5cf6;
        }
        .ProseMirror .ProseMirror-selectednode img {
          box-shadow: 0 0 0 2px #8b5cf6;
        }
        .ProseMirror p {
          margin: 0.5em 0;
        }
      `}</style>
    </div>
  );
};

export default RichTextEditor;