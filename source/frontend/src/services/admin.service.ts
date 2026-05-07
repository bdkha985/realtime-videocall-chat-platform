import apiClient from './apiClient';

export const adminService = {

  getStats: async () => {
    const res = await apiClient.get('/admin/stats');
    return res.data;
  },

  getAllUsers: async (params: { q?: string; page?: number; limit?: number; role?: string } = {}) => {
    const res = await apiClient.get('/admin/users', { params });
    return res.data;
  },

  getUserDetail: async (id: string) => {
    const res = await apiClient.get(`/admin/users/${id}`);
    return res.data;
  },

  updateUser: async (id: string, data: { username?: string; email?: string; role?: string; isActive?: boolean }) => {
    const res = await apiClient.put(`/admin/users/${id}`, data);
    return res.data;
  },

  toggleUserActive: async (id: string) => {
    const res = await apiClient.patch(`/admin/users/${id}/toggle-active`, {});
    return res.data;
  },

  deleteUser: async (id: string) => {
    const res = await apiClient.delete(`/admin/users/${id}`);
    return res.data;
  },

  resetUserPassword: async (id: string, newPassword: string) => {
    const res = await apiClient.patch(`/admin/users/${id}/reset-password`, { newPassword });
    return res.data;
  }
};