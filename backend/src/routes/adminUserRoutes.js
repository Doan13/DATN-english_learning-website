const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { adminMiddleware } = require('../middleware/adminAuth');
const db = require('../config/database');

router.use(authMiddleware);
router.use(adminMiddleware);

// Đếm tổng số người dùng
router.get('/users/count', async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT COUNT(*) AS total FROM users');
    res.json({
      success: true,
      data: { total: rows[0].total }
    });
  } catch (error) {
    console.error('Error in GET /admin/users/count:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
