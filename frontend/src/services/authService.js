import api from './api';

export const authService = {
  login: async (credentials) => {
    try {
      console.log('🔐 Login attempt:', credentials.email);
      const response = await api.post('/auth/login', credentials);
      
      // Log chi tiết để debug
      console.log('Full response:', response);
      console.log('response.data:', response.data);
      console.log('response.data.success:', response.data?.success);
      console.log('response.data.data:', response.data?.data);
      
      if (response.data?.success) {
        // Lấy dữ liệu từ response.data.data
        const token = response.data.data?.token;
        const userId = response.data.data?.userId;
        const username = response.data.data?.username;
        const email = response.data.data?.email;
        
        console.log('Token from response:', token);
        console.log('UserId from response:', userId);
        
        if (token) {
          // LƯU VÀO LOCALSTORAGE
          localStorage.setItem('token', token);
          localStorage.setItem('user', JSON.stringify({ 
            id: userId, 
            username: username, 
            email: email 
          }));
          
          console.log('✅ Token saved:', localStorage.getItem('token'));
          console.log('✅ User saved:', localStorage.getItem('user'));
        } else {
          console.log('❌ Token is undefined! Check response structure.');
        }
      } else {
        console.log('❌ Login failed:', response.data?.message);
      }
      return response.data;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  },
  
  // Các hàm khác giữ nguyên
  getCurrentUser: () => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        return JSON.parse(userStr);
      } catch (e) {
        return null;
      }
    }
    return null;
  },
  
  getToken: () => localStorage.getItem('token'),
  
  isAuthenticated: () => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    return !!(token && user);
  },
  
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
};