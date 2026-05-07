import apiClient from './apiClient';

export const messageService = {

  getMessages: async (conversationId: string) => {
    const response = await apiClient.get(`/messages/${conversationId}`);
    return response.data;
  },

  sendMessage: async (data: { conversationId: string; content: string; messageType?: string }) => {
    const response = await apiClient.post('/messages', data);
    return response.data;
  },

  uploadFile: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await apiClient.post('/messages/upload', formData);
    return response.data;
  },

  markAsRead: async (conversationId: string) => {
    const response = await apiClient.put(`/messages/${conversationId}/read`);
    return response.data;
  },

  saveCallLog: async (conversationId: string, status: string, duration: number = 0) => {
    const response = await apiClient.post(`/messages/${conversationId}/call-log`, {
       status,
       duration
    });
    return response.data;
  },

  clearConversationHistory: async (conversationId: string) => {
    const response = await apiClient.delete(`/messages/${conversationId}/clear`);
    return response.data;
  }
};