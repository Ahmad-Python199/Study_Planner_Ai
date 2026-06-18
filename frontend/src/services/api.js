import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add JWT token to headers
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('study_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const authService = {
  signup: async (name, email, password, educationLevel) => {
    const response = await api.post('/auth/signup', {
      name,
      email,
      password,
      education_level: educationLevel,
    });
    return response.data;
  },
  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    if (response.data.access_token) {
      localStorage.setItem('study_token', response.data.access_token);
    }
    return response.data;
  },
  getMe: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },
  updateMe: async (userData) => {
    const response = await api.put('/auth/me', userData);
    return response.data;
  },
  logout: () => {
    localStorage.removeItem('study_token');
  },
};

export const subjectService = {
  getAll: async () => {
    const response = await api.get('/subjects');
    return response.data;
  },
  create: async (subjectData) => {
    const response = await api.post('/subjects', subjectData);
    return response.data;
  },
  update: async (id, subjectData) => {
    const response = await api.put(`/subjects/${id}`, subjectData);
    return response.data;
  },
  delete: async (id) => {
    await api.delete(`/subjects/${id}`);
  },
};

export const taskService = {
  getAll: async (subjectId = null) => {
    const params = subjectId ? { subject_id: subjectId } : {};
    const response = await api.get('/tasks', { params });
    return response.data;
  },
  create: async (taskData) => {
    const response = await api.post('/tasks', taskData);
    return response.data;
  },
  update: async (id, taskData) => {
    const response = await api.put(`/tasks/${id}`, taskData);
    return response.data;
  },
  delete: async (id) => {
    await api.delete(`/tasks/${id}`);
  },
  createSpacedRepetition: async (subjectId, topic, startDate = null) => {
    const response = await api.post('/tasks/spaced-repetition', {
      subject_id: subjectId,
      topic,
      start_date: startDate,
    });
    return response.data;
  },
};

export const aiService = {
  generatePlan: async (subjectIds, examDate, availableHours, difficulty) => {
    const response = await api.post('/ai/generate-plan', {
      subject_ids: subjectIds,
      exam_date: examDate,
      available_hours: availableHours,
      difficulty,
    });
    return response.data;
  },
  applyPlan: async (planId) => {
    const response = await api.post(`/ai/apply-plan/${planId}`);
    return response.data;
  },
  chat: async (message, sessionId = null, sessionTitle = null) => {
    const response = await api.post('/ai/chat', { 
      message, 
      session_id: sessionId, 
      session_title: sessionTitle 
    });
    return response.data;
  },
  getChatSessions: async () => {
    const response = await api.get('/ai/chat/sessions');
    return response.data;
  },
  getSessionMessages: async (sessionId) => {
    const response = await api.get(`/ai/chat/sessions/${sessionId}`);
    return response.data;
  },
  deleteChatSession: async (sessionId) => {
    await api.delete(`/ai/chat/sessions/${sessionId}`);
  },
  getChatHistory: async () => {
    const response = await api.get('/ai/chat-history');
    return response.data;
  },
  clearChatHistory: async () => {
    await api.delete('/ai/chat-history');
  },
  generateQuiz: async (subjectId, topic, difficulty) => {
    const response = await api.post('/ai/generate-quiz', {
      subject_id: subjectId,
      topic,
      difficulty,
    });
    return response.data;
  },
  submitQuiz: async (quizId, score) => {
    const response = await api.post(`/ai/submit-quiz/${quizId}`, { score });
    return response.data;
  },
  getQuizHistory: async () => {
    const response = await api.get('/ai/quiz-history');
    return response.data;
  },
  deleteQuiz: async (quizId) => {
    await api.delete(`/ai/quiz/${quizId}`);
  },
  getWeakTopics: async () => {
    const response = await api.get('/ai/weak-topics');
    return response.data;
  },
};

export const progressService = {
  getStats: async () => {
    const response = await api.get('/progress');
    return response.data;
  },
};

export default api;
