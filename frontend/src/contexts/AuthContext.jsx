import React, { createContext, useState, useContext, useEffect } from 'react';
import { authService } from '../services/authService';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = () => {
      console.log('Checking authentication status...');
      const currentUser = authService.getCurrentUser();
      const isAuth = authService.isAuthenticated();
      
      if (currentUser && isAuth) {
        console.log('✅ User is authenticated:', currentUser.username);
        setUser(currentUser);
      } else {
        console.log('❌ User is not authenticated');
        setUser(null);
      }
      setLoading(false);
    };
    
    checkAuth();
  }, []);

  const login = async (credentials) => {
    console.log('🔐 Login function called');
    try {
      const response = await authService.login(credentials);
      console.log('Login response received:', response);
      
      if (response.success) {
        const userData = authService.getCurrentUser();
        console.log('User data after login:', userData);
        setUser(userData);
        toast.success('Đăng nhập thành công!');
        return { success: true };
      } else {
        toast.error(response.message || 'Đăng nhập thất bại');
        return { success: false, message: response.message };
      }
    } catch (error) {
      console.error('Login exception:', error);
      toast.error('Không thể kết nối đến server');
      return { success: false, message: 'Connection error' };
    }
  };

  const register = async (userData) => {
    console.log('📝 Register function called');
    try {
      const response = await authService.register(userData);
      if (response.success) {
        const userInfo = authService.getCurrentUser();
        setUser(userInfo);
        toast.success('Đăng ký thành công!');
        return { success: true };
      } else {
        toast.error(response.message || 'Đăng ký thất bại');
        return { success: false };
      }
    } catch (error) {
      console.error('Register exception:', error);
      toast.error('Không thể kết nối đến server');
      return { success: false };
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    toast.success('Đã đăng xuất');
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user
  };

  console.log('AuthContext state:', { 
    hasUser: !!user, 
    loading, 
    isAuthenticated: !!user 
  });

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};