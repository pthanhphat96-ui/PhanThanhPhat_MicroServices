import { orderApi } from './api';

export const cartService = {
  getByUser: async (userId = 1) => {
    const res = await orderApi.get(`/carts/user/${userId}`);
    return res.data;
  },
  addItem: async (userId, productId, quantity = 1, variantId = null) => {
    const res = await orderApi.post('/carts/items', { userId, productId, variantId, quantity });
    return res.data;
  },
  updateQuantity: async (itemId, quantity) => {
    const res = await orderApi.put(`/carts/items/${itemId}`, null, {
      params: { quantity },
    });
    return res.data;
  },
  updateVariant: async (itemId, variantId) => {
    const res = await orderApi.put(`/carts/items/${itemId}/variant`, null, {
      params: { variantId },
    });
    return res.data;
  },
  removeItem: async (itemId) => {
    const res = await orderApi.delete(`/carts/items/${itemId}`);
    return res.data;
  },
  clear: async (userId = 1) => {
    await orderApi.delete(`/carts/user/${userId}`);
  },
};
