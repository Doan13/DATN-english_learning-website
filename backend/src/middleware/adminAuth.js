const db = require('../config/database');

// Middleware kiểm tra quyền admin
const adminMiddleware = async (req, res, next) => {
    try {
        const userId = req.user.userId;
        
        const [rows] = await db.execute(
            'SELECT role FROM users WHERE id = ?',
            [userId]
        );
        
        if (rows.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'User not found' 
            });
        }
        
        if (rows[0].role !== 'admin') {
            return res.status(403).json({ 
                success: false, 
                message: 'Access denied. Admin only.' 
            });
        }
        
        req.admin = { userId, role: rows[0].role };
        next();
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Ghi log hoạt động admin
const logAdminAction = async (req, res, next) => {
    const originalJson = res.json;
    res.json = function(data) {
        if (data.success && req.admin && req.method !== 'GET') {
            const logData = {
                admin_id: req.admin.userId,
                action: `${req.method} ${req.baseUrl}${req.route?.path || ''}`,
                target_type: req.params.id ? 'resource' : null,
                target_id: req.params.id || null,
                details: JSON.stringify({
                    body: req.body,
                    query: req.query,
                    params: req.params
                }),
                ip_address: req.ip || req.connection?.remoteAddress
            };
            
            db.execute(
                `INSERT INTO admin_logs (admin_id, action, target_type, target_id, details, ip_address) 
                 VALUES (?, ?, ?, ?, ?, ?)`,
                [logData.admin_id, logData.action, logData.target_type, 
                 logData.target_id, logData.details, logData.ip_address]
            ).catch(err => console.error('Log error:', err));
        }
        originalJson.call(this, data);
    };
    next();
};

module.exports = { adminMiddleware, logAdminAction };