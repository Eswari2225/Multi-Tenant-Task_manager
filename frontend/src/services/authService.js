import apiClient from './api.js';

export const authService = {
  register: async (email, password, firstName, lastName, organizationName) => {
    return apiClient.post('/auth/register', {
      email,
      password,
      firstName,
      lastName,
      organizationName,
    });
  },

  login: async (email, password) => {
    return apiClient.post('/auth/login', { email, password });
  },

  joinOrganization: async (email, password, organizationName) => {
    return apiClient.post('/auth/join-organization', {
      email,
      password,
      organizationName,
    });
  },

  me: async () => {
    return apiClient.get('/auth/me');
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
};
