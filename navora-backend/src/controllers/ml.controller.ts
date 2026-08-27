import { Request, Response } from 'express';
import axios from 'axios';

const ML_API_URL = 'http://localhost:8000';

export const getFreightForecast = async (req: Request, res: Response) => {
  try {
    const { features } = req.body;
    if (!features) {
      return res.status(400).json({ error: 'Features are required' });
    }

    const response = await axios.post(`${ML_API_URL}/predict/freight-rate`, { features });
    res.json(response.data);
  } catch (error: any) {
    console.error('Error fetching freight forecast:', error.message);
    res.status(500).json({ error: 'Failed to fetch prediction from ML service' });
  }
};

export const getVesselCompatibility = async (req: Request, res: Response) => {
  try {
    const { features } = req.body;
    if (!features) {
      return res.status(400).json({ error: 'Features are required' });
    }

    const response = await axios.post(`${ML_API_URL}/predict/compatibility`, { features });
    res.json(response.data);
  } catch (error: any) {
    console.error('Error fetching compatibility score:', error.message);
    res.status(500).json({ error: 'Failed to fetch prediction from ML service' });
  }
};
