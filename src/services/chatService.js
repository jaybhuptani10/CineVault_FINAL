import axios from "axios";

// Uses the global axios instance (baseURL + auth header are set in App.jsx)
export const getConversations = async () => (await axios.get("/api/chat/conversations")).data || [];

export const getMessages = async (userId, { before, limit = 50 } = {}) =>
  (await axios.get(`/api/chat/messages/${userId}`, { params: { before, limit } })).data || [];

export const sendMessage = async (receiverId, text) =>
  (await axios.post("/api/chat/send", { receiverId, text })).data;

export const markConversationRead = async (userId) => (await axios.post(`/api/chat/read/${userId}`)).data;

export const getUnreadTotal = async () => (await axios.get("/api/chat/unread")).data;
