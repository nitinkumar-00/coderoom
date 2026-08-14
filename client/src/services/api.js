import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

export const createRoomApi = async (name, language, userName) => {
  const response = await api.post('/rooms', { name, language, userName });
  return response.data;
};

export const getRoomApi = async (roomId) => {
  const response = await api.get(`/rooms/${roomId}`);
  return response.data;
};

export const joinRoomApi = async (roomId, userName, userId) => {
  const response = await api.post(`/rooms/${roomId}/join`, { userName, userId });
  return response.data;
};

export const updatePermissionApi = async (roomId, targetUserId, permission, requesterId) => {
  const response = await api.patch(`/rooms/${roomId}/members/${targetUserId}/permission`, {
    permission,
    requesterId
  });
  return response.data;
};

export const removeMemberApi = async (roomId, targetUserId, requesterId) => {
  const response = await api.delete(`/rooms/${roomId}/members/${targetUserId}`, {
    data: { requesterId }
  });
  return response.data;
};

export const saveRoomApi = async (roomId, code, language, requesterId) => {
  const response = await api.put(`/rooms/${roomId}`, {
    code,
    language,
    requesterId
  });
  return response.data;
};

export const getMessagesApi = async (roomId) => {
  const response = await api.get(`/rooms/${roomId}/messages`);
  return response.data;
};

export default api;
