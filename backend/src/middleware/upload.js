const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Cấu hình lưu file
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let folder = 'uploads/';
    if (file.fieldname === 'image') {
      // Kiểm tra xem có phải upload cho grammar không
      if (req.originalUrl.includes('/grammar/')) {
        folder += 'grammar';
      } else {
        folder += 'images';
      }
    } else if (file.fieldname === 'audio') {
      folder += 'audio';
    }
    
    // Tạo thư mục nếu chưa tồn tại
    fs.mkdirSync(folder, { recursive: true });
    cb(null, folder);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});

// Kiểm tra loại file
const fileFilter = (req, file, cb) => {
  if (file.fieldname === 'image') {
    // Kiểm tra file ảnh
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (mimetype && extname) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  } else if (file.fieldname === 'audio') {
    // Kiểm tra file audio (extension + MIME chuẩn từ browser)
    const allowedExtensions = new Set(['.mp3', '.wav', '.ogg', '.m4a']);
    const allowedMimeTypes = new Set([
      'audio/mpeg',  // mp3
      'audio/mp3',
      'audio/wav',
      'audio/x-wav',
      'audio/wave',
      'audio/ogg',
      'audio/x-m4a',
      'audio/m4a',
      'audio/mp4'    // some browsers report m4a as mp4 audio
    ]);
    const extname = path.extname(file.originalname).toLowerCase();
    const isAllowedExtension = allowedExtensions.has(extname);
    const isAllowedMimeType = allowedMimeTypes.has(file.mimetype);

    if (isAllowedMimeType && isAllowedExtension) {
      cb(null, true);
    } else {
      cb(new Error('Only audio files are allowed'), false);
    }
  } else {
    cb(new Error('Invalid field name'), false);
  }
};

const upload = multer({ 
  storage, 
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB
});

module.exports = upload;