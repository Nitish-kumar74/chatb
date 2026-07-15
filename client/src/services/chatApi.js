import api from "./axios.js";

export const fetchUsers = (search = "") => api.get(`/users?search=${encodeURIComponent(search)}`);

export const fetchConversations = () => api.get("/messages/conversations");

export const fetchMessages = (userId, page = 1) =>
  api.get(`/messages/${userId}?page=${page}&limit=30`);

export const sendMessage = (userId, payload, isFormData = false) =>
  api.post(`/messages/${userId}`, payload, {
    headers: isFormData ? { "Content-Type": "multipart/form-data" } : undefined,
  });

export const editMessage = (id, text) => api.put(`/messages/${id}`, { text });

export const deleteMessage = (id) => api.delete(`/messages/${id}`);

export const reactToMessage = (id, emoji) => api.put(`/messages/${id}/react`, { emoji });
