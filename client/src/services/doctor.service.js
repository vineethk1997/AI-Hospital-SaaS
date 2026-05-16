import { api } from './api.js';

export const listDoctors = async (department) => {
  const { data } = await api.get('/doctors', {
    params: { department }
  });

  return data;
};
