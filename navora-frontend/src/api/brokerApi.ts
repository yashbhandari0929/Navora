import apiClient from './apiClient';

export const brokerApi = {
  getAll: async () => {
    const response = await apiClient.get('/broker/all');
    return response.data;
  },

  getQuotations: async () => {
    const response = await apiClient.get('/broker/quotations');
    return response.data;
  },

  getContracts: async () => {
    const response = await apiClient.get('/broker/contracts');
    return response.data;
  },

  getNegotiations: async () => {
    const response = await apiClient.get('/broker/negotiations');
    return response.data;
  }
};
