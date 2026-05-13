const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');
const path = require('path');


dotenv.config();

// Import routes
const authRoutes = require('./src/routes/authRoutes');
const vocabularyRoutes = require('./src/routes/vocabularyRoutes');
const flashcardRoutes = require('./src/routes/flashcardRoutes');
const progressRoutes = require('./src/routes/progressRoutes');
const quizRoutes = require('./src/routes/quizRoutes');
const gamificationRoutes = require('./src/routes/gamificationRoutes');
const adminDashboardRoutes = require('./src/routes/adminDashboardRoutes');
const adminGrammarRoutes = require('./src/routes/adminGrammarRoutes');
const adminFlashcardRoutes = require('./src/routes/adminFlashcardRoutes');
const adminVocabularyRoutes = require('./src/routes/adminVocabularyRoutes');
const adminUserRoutes = require('./src/routes/adminUserRoutes');
const grammarRoutes = require('./src/routes/grammarRoutes');
const uploadRoutes = require('./src/routes/uploadRoutes');
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet()); // Bảo mật
app.use(compression()); // Nén dữ liệu
app.use(cors()); // Cho phép cross-origin
app.use(express.json({ limit: '10mb' })); // Parse JSON body
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Phục vụ file tĩnh từ thư mục uploads với header cross-origin
app.use('/uploads', express.static(path.join(__dirname, 'uploads'), {
  setHeaders: (res, filePath) => {
    // Quan trọng: cho phép truy cập từ frontend ở cổng khác (ví dụ 3000)
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    // Tuỳ chọn: set Content-Type chính xác cho audio (có thể không cần)
    if (filePath.endsWith('.mp3')) {
      res.setHeader('Content-Type', 'audio/mpeg');
    } else if (filePath.endsWith('.wav')) {
      res.setHeader('Content-Type', 'audio/wav');
    }
  }
}));
console.log('Serving uploads from:', path.join(__dirname, 'uploads'));

// Rate limiting - chống spam
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100
});
//app.use('/api', limiter);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/vocabulary', vocabularyRoutes);
app.use('/api/flashcards', flashcardRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/quizzes', quizRoutes);
app.use('/api/gamification', gamificationRoutes);
app.use('/api/grammar', grammarRoutes);

app.use('/api/upload', uploadRoutes);
app.use('/api/admin', adminGrammarRoutes);
app.use('/api/admin', adminFlashcardRoutes);
app.use('/api/admin', adminVocabularyRoutes);
app.use('/api/admin', adminUserRoutes);
app.use('/api/admin', adminDashboardRoutes);
// Health check
app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'OK', timestamp: new Date() });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Error:', err.stack);
    res.status(500).json({ 
        success: false, 
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ success: false, message: 'API endpoint not found' });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📝 Environment: ${process.env.NODE_ENV}`);
    console.log(`🔗 API URL: http://localhost:${PORT}/api`);
});