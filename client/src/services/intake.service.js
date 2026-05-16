import { api } from './api.js';

export const createIntake = async (payload) => {
  const { data } = await api.post('/intakes', payload);
  return data;
};

export const listIntakes = async () => {
  const { data } = await api.get('/intakes');
  return data;
};
