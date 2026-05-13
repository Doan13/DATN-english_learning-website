import api from './api';

export const grammarService = {
    // Lấy danh sách chủ đề
    getAllTopics: async (level = 'all') => {
        const response = await api.get(`/grammar/topics?level=${level}`);
        return response.data;
    },

    // Lấy chi tiết chủ đề
    getTopicDetail: async (topicId) => {
        const response = await api.get(`/grammar/topics/${topicId}`);
        return response.data;
    },

    // Nộp bài tập
    submitExercise: async (topicId, answers) => {
        const response = await api.post(`/grammar/topics/${topicId}/submit`, { answers });
        return response.data;
    },

    // Lấy thống kê
    getStatistics: async () => {
        const response = await api.get('/grammar/statistics');
        return response.data;
    },

    // ========== ADMIN ==========
    getAllTopicsAdmin: async (page = 1, limit = 10, search = '') => {
        const response = await api.get(`/admin/grammar/topics?page=${page}&limit=${limit}&search=${search}`);
        return response.data;
    },

    getTopicById: async (id) => {
        const response = await api.get(`/admin/grammar/topics/${id}`);
        return response.data;
    },

    createTopic: async (data) => {
        const response = await api.post('/admin/grammar/topics', data);
        return response.data;
    },

    updateTopic: async (id, data) => {
        const response = await api.put(`/admin/grammar/topics/${id}`, data);
        return response.data;
    },

    deleteTopic: async (id) => {
        const response = await api.delete(`/admin/grammar/topics/${id}`);
        return response.data;
    }
};