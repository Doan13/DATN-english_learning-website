import api from './api';

export const flashcardService = {
  // Vocabulary Sets
  getMySets: async () => {
    const response = await api.get('/vocabulary/my-sets');
    return response.data;
  },

  getPublicSets: async () => {
    const response = await api.get('/vocabulary/public');
    return response.data;
  },

  createSet: async (setData) => {
    const response = await api.post('/vocabulary', setData);
    return response.data;
  },

  updateSet: async (id, setData) => {
    const response = await api.put(`/vocabulary/${id}`, setData);
    return response.data;
  },

  deleteSet: async (id) => {
    const response = await api.delete(`/vocabulary/${id}`);
    return response.data;
  },

  // Flashcards
  getFlashcards: async (setId) => {
    const response = await api.get(`/flashcards/set/${setId}`);
    return response.data;
  },

  createFlashcard: async (flashcardData) => {
    const response = await api.post('/flashcards', flashcardData);
    return response.data;
  },

  updateFlashcard: async (id, flashcardData) => {
    const response = await api.put(`/flashcards/${id}`, flashcardData);
    return response.data;
  },

  deleteFlashcard: async (id) => {
    const response = await api.delete(`/flashcards/${id}`);
    return response.data;
  },

  reviewFlashcard: async (flashcardId, quality) => {
    const response = await api.post(`/flashcards/${flashcardId}/review`, { quality });
    return response.data;
  },

  getDueFlashcards: async () => {
    const response = await api.get('/flashcards/due');
    return response.data;
  },

  getStatistics: async () => {
    const response = await api.get('/flashcards/statistics');
    return response.data;
  },
    // Upload file (ảnh hoặc âm thanh)
  uploadFile: async (file, type) => {
    const formData = new FormData();
    formData.append(type, file); // 'image' hoặc 'audio'
    const response = await api.post(`/upload/${type}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
},
  getFlashcardById: async (id) => {
  const res = await api.get(`/flashcards/${id}`);
  return res.data;
},
updateFlashcard: async (id, data) => {
  const res = await api.put(`/flashcards/${id}`, data);
  return res.data;
},
deleteFlashcard: async (id) => {
  const res = await api.delete(`/flashcards/${id}`);
  return res.data;
}
};
