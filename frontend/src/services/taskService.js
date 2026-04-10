import apiClient from './api.js';

export const taskService = {
  createTask: async (taskData) => {
    return apiClient.post('/tasks', taskData);
  },

  getTasks: async () => {
    return apiClient.get('/tasks');
  },

  getTaskById: async (taskId) => {
    return apiClient.get(`/tasks/${taskId}`);
  },

  updateTask: async (taskId, updateData) => {
    return apiClient.put(`/tasks/${taskId}`, updateData);
  },

  deleteTask: async (taskId) => {
    return apiClient.delete(`/tasks/${taskId}`);
  },
};
