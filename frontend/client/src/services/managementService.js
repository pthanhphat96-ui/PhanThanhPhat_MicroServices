import { orderApi, userApi } from './api';

export const orderService = {
  getAll: async () => (await orderApi.get('/orders')).data,
  updateStatus: async (id, status, cancelReason) =>
    (await orderApi.put(`/orders/${id}/status`, null, { params: { status, cancelReason } })).data,
  remove: async (id) => {
    await orderApi.delete(`/orders/${id}`);
  },
};

export const userService = {
  getAll: async () => (await userApi.get('/users')).data,
  create: async (data) => (await userApi.post('/users', data)).data,
  update: async (id, data) => (await userApi.put(`/users/${id}`, data)).data,
  remove: async (id) => {
    await userApi.delete(`/users/${id}`);
  },
};
