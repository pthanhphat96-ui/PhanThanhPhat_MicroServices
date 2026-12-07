import { orderApi } from './api';

export const orderService = {
  getAll: async () => {
    const res = await orderApi.get('/orders');
    return res.data;
  },
  getByUser: async (userId = 1) => {
    const res = await orderApi.get(`/orders/user/${userId}`);
    return res.data;
  },
  getById: async (id) => {
    const res = await orderApi.get(`/orders/${id}`);
    return res.data;
  },
  create: async (data) => {
    const res = await orderApi.post('/orders', data);
    return res.data;
  },
  updateStatus: async (id, status, cancelReason) => {
    const res = await orderApi.put(`/orders/${id}/status`, null, {
      params: { status, cancelReason },
    });
    return res.data;
  },
};
