import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// User API
export const userApi = {
  create: (data: { username: string; email: string; password: string }) =>
    api.post('/users', data),
  get: (id: string) => api.get(`/users/${id}`),
};

// City API
export const cityApi = {
  create: (userId: string, data: { name: string; width?: number; height?: number }) =>
    api.post(`/cities?userId=${userId}`, data),
  get: (id: string) => api.get(`/cities/${id}`),
  getByUser: (userId: string) => api.get(`/cities/user/${userId}`),
};

// Building API
export const buildingApi = {
  create: (cityId: string, data: any) =>
    api.post(`/buildings?cityId=${cityId}`, data),
  getByCity: (cityId: string) => api.get(`/buildings/city/${cityId}`),
  upgrade: (id: string) => api.post(`/buildings/${id}/upgrade`),
  remove: (id: string) => api.delete(`/buildings/${id}`),
};

// Economy API
export const economyApi = {
  getBalance: (cityId: string) => api.get(`/economy/city/${cityId}/balance`),
  getTransactions: (cityId: string, limit?: number) =>
    api.get(`/economy/city/${cityId}/transactions`, { params: { limit } }),
};

// Multiplayer API
export const multiplayerApi = {
  createTrade: (data: any) => api.post('/multiplayer/trade', data),
  acceptTrade: (id: string, cityId: string) =>
    api.post(`/multiplayer/trade/${id}/accept?cityId=${cityId}`),
  rejectTrade: (id: string, cityId: string) =>
    api.post(`/multiplayer/trade/${id}/reject?cityId=${cityId}`),
  getTrades: (cityId: string) => api.get(`/multiplayer/trade/city/${cityId}`),
  createMarketOrder: (data: any) => api.post('/multiplayer/market/order', data),
  getMarketOrders: (resourceType?: string) =>
    api.get('/multiplayer/market/orders', { params: { resourceType } }),
  getLeaderboard: (limit?: number) =>
    api.get('/multiplayer/leaderboard', { params: { limit } }),
};

export default api;
