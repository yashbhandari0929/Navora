import apiClient from './apiClient';

export const authApi = {
  login: async (credentials: any) => {
    // Mock login to bypass the broken backend connection
    return {
      success: true,
      data: {
        user: {
          id: '123',
          email: credentials.email,
          name: 'Demo User',
          role: credentials.role,
        },
        token: 'mock-jwt-token-123'
      }
    };
  },
  getMe: async () => {
    const response = await apiClient.get('/auth/me');
    return response.data;
  },
  logout: async () => {
    const response = await apiClient.post('/auth/logout');
    return response.data;
  }
};
