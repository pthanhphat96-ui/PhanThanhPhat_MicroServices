import { productApi } from './api';

const PRODUCT_ORIGIN = (import.meta.env.VITE_PRODUCT_API_URL || 'http://localhost:8081/api').replace(/\/api\/?$/, '');

export function resolveImageUrl(url) {
  if (!url) return null;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${PRODUCT_ORIGIN}${url.startsWith('/') ? '' : '/'}${url}`;
}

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

export const productImageService = {
  getByProductId: async (productId) =>
    (await productApi.get(`/product-images/product/${productId}`)).data,
  upload: async (productId, file, isPrimary = false) => {
    const formData = new FormData();
    formData.append('productId', productId);
    formData.append('file', file);
    formData.append('isPrimary', isPrimary);
    return (
      await productApi.post('/product-images/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
    ).data;
  },
  setPrimary: async (id) => (await productApi.put(`/product-images/${id}/primary`)).data,
  remove: async (id) => {
    await productApi.delete(`/product-images/${id}`);
  },
};

export const productVariantService = {
  getByProductId: async (productId) =>
    (await productApi.get(`/product-variants/product/${productId}`)).data,
  create: async (data) => (await productApi.post('/product-variants', data)).data,
  update: async (id, data) => (await productApi.put(`/product-variants/${id}`, data)).data,
  updateStock: async (id, stockQuantity) =>
    (await productApi.patch(`/product-variants/${id}/stock`, null, { params: { stockQuantity } })).data,
  remove: async (id) => {
    await productApi.delete(`/product-variants/${id}`);
  },
};
