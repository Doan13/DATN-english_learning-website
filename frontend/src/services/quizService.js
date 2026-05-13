import api from './api';

export const quizService = {
  // Tạo quiz mới từ bộ từ vựng
  generateQuiz: async (setId, numberOfQuestions = 10, title = null) => {
    try {
      const response = await api.post(`/quizzes/generate/${setId}`, {
        numberOfQuestions,
        title
      });
      return response.data;
    } catch (error) {
      console.error('Generate quiz error:', error);
      throw error;
    }
  },

  // Lấy câu hỏi của quiz
  getQuizQuestions: async (quizId) => {
    try {
      const response = await api.get(`/quizzes/${quizId}/questions`);
      return response.data;
    } catch (error) {
      console.error('Get quiz questions error:', error);
      throw error;
    }
  },

  // Nộp bài quiz
  submitQuiz: async (quizId, answers, timeSpent = null) => {
    try {
      const response = await api.post(`/quizzes/${quizId}/submit`, {
        answers,
        timeSpent
      });
      return response.data;
    } catch (error) {
      console.error('Submit quiz error:', error);
      throw error;
    }
  },

  // Lấy lịch sử làm quiz của user
  getQuizHistory: async (limit = 20) => {
    try {
      const response = await api.get(`/quizzes/history?limit=${limit}`);
      return response.data;
    } catch (error) {
      console.error('Get quiz history error:', error);
      throw error;
    }
  },

  // Lấy thống kê quiz của user
  getQuizStatistics: async () => {
    try {
      const response = await api.get('/quizzes/statistics');
      return response.data;
    } catch (error) {
      console.error('Get quiz statistics error:', error);
      throw error;
    }
  },

  // Lấy danh sách quiz của một bộ từ vựng
  getQuizzesBySet: async (setId) => {
    try {
      const response = await api.get(`/quizzes/set/${setId}`);
      return response.data;
    } catch (error) {
      console.error('Get quizzes by set error:', error);
      throw error;
    }
  },

  // Lấy chi tiết quiz
  getQuizDetail: async (quizId) => {
    try {
      const response = await api.get(`/quizzes/${quizId}`);
      return response.data;
    } catch (error) {
      console.error('Get quiz detail error:', error);
      throw error;
    }
  }
};