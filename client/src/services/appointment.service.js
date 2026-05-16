import { api } from './api.js';

export const createAppointment = async (payload) => {
  const { data } = await api.post('/appointments', payload);
  return data;
};

export const listAppointments = async () => {
  const { data } = await api.get('/appointments');
  return data;
};
