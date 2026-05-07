import apiClient from './apiClient';

export const groupService = {
  getGroupDetails: async (groupId: string) => {
    const response = await apiClient.get(`/groups/${groupId}`);
    return response.data;
  },

  addMember: async (groupId: string, memberId: string) => {
    const response = await apiClient.post(`/groups/${groupId}/add-member`, { memberId });
    return response.data;
  },

  removeMember: async (groupId: string, memberId: string) => {
    const response = await apiClient.post(`/groups/${groupId}/remove-member`, { memberId });
    return response.data;
  },

  leaveGroup: async (groupId: string) => {
    const response = await apiClient.post(`/groups/${groupId}/leave`);
    return response.data;
  },

  disbandGroup: async (groupId: string) => {
    const response = await apiClient.post(`/groups/${groupId}/disband`);
    return response.data;
  },

  promoteAdmin: async (groupId: string, memberId: string) => {
    const response = await apiClient.post(`/groups/${groupId}/promote`, { memberId });
    return response.data;
  },

  updateGroup: async (groupId: string, data: { name?: string; avatar?: string }) => {
    const response = await apiClient.put(`/groups/${groupId}`, data);
    return response.data;
  }
};