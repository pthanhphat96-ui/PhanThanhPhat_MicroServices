import { productApi } from './api';

export const categoryService = {
  getAll: async () => (await productApi.get('/categories')).data,
  create: async (data) => (await productApi.post('/categories', data)).data,
  update: async (id, data) => (await productApi.put(`/categories/${id}`, data)).data,
  remove: async (id) => {
    await productApi.delete(`/categories/${id}`);
  },
};

export const brandService = {
  getAll: async () => (await productApi.get('/brands')).data,
  create: async (data) => (await productApi.post('/brands', data)).data,
  update: async (id, data) => (await productApi.put(`/brands/${id}`, data)).data,
  remove: async (id) => {
    await productApi.delete(`/brands/${id}`);
  },
};

export const productService = {
  getAll: async (page = 0, size = 50) =>
    (await productApi.get('/products', { params: { page, size } })).data,
  create: async (data) => (await productApi.post('/products', data)).data,
  update: async (id, data) => (await productApi.put(`/products/${id}`, data)).data,
  remove: async (id) => {
    await productApi.delete(`/products/${id}`);
  },
};
