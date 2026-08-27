import apiClient from './apiClient';

export const auditApi = {
  getAll: async () => {
    const response = await apiClient.get('/audit-logs');
    return response.data;
  },
  
  getByEntity: async (entityType: string, entityId: string) => {
    const response = await apiClient.get(`/audit-logs/${entityType}/${entityId}`);
    return response.data;
  }
};
