import apiClient from './apiClient';

export const userService = {

  getGroups: async () => {
    const response = await apiClient.get(`/users/groups`); 
    return response.data;
  },
  getFriends: async () => {
    const response = await apiClient.get(`/users/friends`);
    return response.data;
  },

  createGroup: async (name: string, members: string[]) => {
    const response = await apiClient.post('/users/create-group', { name, members });
    return response.data;
  },

  searchUsers: async (query: string) => {
    const response = await apiClient.get('/users/search', { params: { q: query } });
    return response.data;
  },

  sendFriendRequest: async (targetId: string) => {
    const response = await apiClient.post('/users/request', { targetId });
    return response.data;
  },

  acceptFriendRequest: async (senderId: string) => {
    const response = await apiClient.post('/users/request/accept', { senderId });
    return response.data;
  },

  rejectFriendRequest: async (senderId: string) => {
    const response = await apiClient.post('/users/request/reject', { senderId });
    return response.data;
  },

  getFriendRequests: async () => {
    const response = await apiClient.get(`/users/requests`);
    return response.data;
  },

  unfriendUser: async (targetId: string) => {
    const response = await apiClient.post('/users/unfriend', { targetId });
    return response.data;
  },

  blockUser: async (targetId: string) => {
    const response = await apiClient.post('/users/block', { targetId });
    return response.data;
  },

  unblockUser: async (targetId: string) => {
    const response = await apiClient.post('/users/unblock', { targetId });
    return response.data;
  },

  getPrivateChats: async () => {
    const response = await apiClient.get(`/users/private`);
    return response.data;
  },

  getUserById: async (id: string) => {
    const response = await apiClient.get(`/users/${id}`);
    return response.data;
  },

  updateUser: async (data: { username?: string; email?: string; avatar?: string; status?: string }) => {
    const response = await apiClient.put(`/users/profile`, data);
    return response.data;
  },

  uploadAvatar: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await apiClient.post('/users/upload', formData);
    return response.data;
  },

  changePassword: async (data: { oldPassword: string; newPassword: string }) => {
    const response = await apiClient.post('/users/change-password', data);
    return response.data;
  },

  getProfile: async () => {
    try {
      const response = await apiClient.get('/api/v1/users/profile');
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};