import { userApi } from './api';

export const userService = {
  getActive: async () => {
    const res = await userApi.get('/users/active');
    return res.data;
  },
  getById: async (id) => {
    const res = await userApi.get(`/users/${id}`);
    return res.data;
  },
};
