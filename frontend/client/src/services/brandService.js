import { productApi } from './api';

export const brandService = {
  getAll: async () => {
    const res = await productApi.get('/brands');
    return res.data;
  },
  getById: async (id) => {
    const res = await productApi.get(`/brands/${id}`);
    return res.data;
  },
};
