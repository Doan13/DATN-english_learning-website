const express = require('express');
const authController = require('../controllers/AuthController');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

router.post('/register', authController.register.bind(authController));
router.post('/login', authController.login.bind(authController));
router.get('/me', authMiddleware, authController.getMe.bind(authController));

module.exports = router;