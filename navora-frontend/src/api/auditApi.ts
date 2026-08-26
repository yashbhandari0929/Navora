import apiClient from './apiClient';

export const auditApi = {
  getAll: async () => {
    return apiClient.get('/audit-logs');
  },
  
  getByEntity: async (entityType: string, entityId: string) => {
    return apiClient.get(`/audit-logs/${entityType}/${entityId}`);
  }
};
