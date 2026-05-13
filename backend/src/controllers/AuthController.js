const authService = require('../services/AuthService');

class AuthController {
    async register(req, res) {
        try {
            const { username, email, password } = req.body;
            
            // Validate input
            if (!username || !email || !password) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Please provide username, email and password' 
                });
            }
            
            if (password.length < 6) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Password must be at least 6 characters' 
                });
            }
            
            const result = await authService.register(username, email, password);
            res.status(201).json({ success: true, data: result });
        } catch (error) {
            res.status(400).json({ success: false, message: error.message });
        }
    }

   async login(req, res) {
  try {
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    
    // Đảm bảo trả về đúng cấu trúc
    res.json({ 
      success: true, 
      data: {
        userId: result.userId,
        username: result.username,
        email: result.email,
        token: result.token
      }
    });
  } catch (error) {
    res.status(401).json({ success: false, message: error.message });
  }
}

    async getMe(req, res) {
        try {
            res.status(200).json({ success: true, data: req.user });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
}

module.exports = new AuthController();