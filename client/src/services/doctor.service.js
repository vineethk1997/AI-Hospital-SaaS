import { api } from './api.js';

export const listDoctors = async (department) => {
  const { data } = await api.get('/doctors', {
    params: { department }
  });

  return data;
};

export const createDoctor = async (payload) => {
  const { data } = await api.post('/doctors', payload);
  return data;
};

export const updateDoctor = async (id, payload) => {
  const { data } = await api.put(`/doctors/${id}`, payload);
  return data;
};

export const deleteDoctor = async (id) => {
  const { data } = await api.delete(`/doctors/${id}`);
  return data;
};
