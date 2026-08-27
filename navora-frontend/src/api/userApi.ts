import apiClient from './apiClient';

export const userApi = {
  getAll: async () => {
    const response = await apiClient.get('/users');
    return response.data;
  }
};
