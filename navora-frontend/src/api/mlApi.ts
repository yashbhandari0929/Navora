import axios from 'axios';

const ML_API_URL = 'http://localhost:8000';

export const mlApi = {
  getFreightForecast: async (features: Record<string, any>) => {
    const response = await axios.post(`${ML_API_URL}/predict/freight-rate`, { features });
    return response.data;
  },

  getVesselCompatibility: async (features: Record<string, any>) => {
    const response = await axios.post(`${ML_API_URL}/predict/compatibility`, { features });
    return response.data;
  }
};

