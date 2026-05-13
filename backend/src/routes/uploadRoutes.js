const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { adminMiddleware } = require('../middleware/adminAuth');
const upload = require('../middleware/upload');
const fs = require('fs');
const path = require('path');

const handleUploadError = (res, error) => {
  if (!error) return false;
  return res.status(400).json({
    success: false,
    message: error.message || 'Invalid upload request'
  });
};

// Upload ảnh
router.post('/image', authMiddleware, (req, res) => {
  upload.single('image')(req, res, (error) => {
    if (handleUploadError(res, error)) return;
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }
    const url = `${req.protocol}://${req.get('host')}/uploads/images/${req.file.filename}`;
    res.json({ success: true, data: { url } });
  });
});

// Upload âm thanh
router.post('/audio', authMiddleware, (req, res) => {
  upload.single('audio')(req, res, (error) => {
    if (handleUploadError(res, error)) return;
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }
    const url = `${req.protocol}://${req.get('host')}/uploads/audio/${req.file.filename}`;
    res.json({ success: true, data: { url } });
  });
});
// UPLOAD ẢNH CHO GRAMMAR (THÊM MỚI)
// ============================================
router.post('/grammar/image', authMiddleware, adminMiddleware, upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }
    
    // Tạo thư mục grammar nếu chưa có
    const grammarDir = path.join(__dirname, '../../uploads/grammar');
    if (!fs.existsSync(grammarDir)) {
      fs.mkdirSync(grammarDir, { recursive: true });
    }
    
    const url = `${req.protocol}://${req.get('host')}/uploads/grammar/${req.file.filename}`;
    res.json({ success: true, data: { url } });
  } catch (error) {
    console.error('Upload grammar image error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});
module.exports = router;