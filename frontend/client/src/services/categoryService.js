import { productApi } from './api';

export const categoryService = {
  getAll: async () => {
    const res = await productApi.get('/categories');
    return res.data;
  },
  getActive: async () => {
    const res = await productApi.get('/categories/active');
    return res.data;
  },
  getById: async (id) => {
    const res = await productApi.get(`/categories/${id}`);
    return res.data;
  },
};
