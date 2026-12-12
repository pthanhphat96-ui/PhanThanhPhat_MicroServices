import { productApi } from './api';

export const productService = {
  getAll: async (page = 0, size = 12) => {
    const res = await productApi.get('/products', { params: { page, size } });
    return res.data;
  },
  getById: async (id) => {
    const res = await productApi.get(`/products/${id}`);
    return res.data;
  },
  search: async (keyword, page = 0, size = 12) => {
    const res = await productApi.get('/products/search', {
      params: { keyword, page, size },
    });
    return res.data;
  },
  getByCategory: async (categoryId, page = 0, size = 12) => {
    const res = await productApi.get(`/products/category/${categoryId}`, {
      params: { page, size },
    });
    return res.data;
  },
  getByBrand: async (brandId, page = 0, size = 12) => {
    const res = await productApi.get(`/products/brand/${brandId}`, {
      params: { page, size },
    });
    return res.data;
  },
  getImages: async (productId) => {
    const res = await productApi.get(`/product-images/product/${productId}`);
    return res.data;
  },
  getVariants: async (productId) => {
    const res = await productApi.get(`/product-variants/product/${productId}`);
    return res.data;
  },
};
