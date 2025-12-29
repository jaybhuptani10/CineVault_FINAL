import api from "./apiClient";

export const getInterestStats = (movieId) =>
  api.get(`/api/interests/${movieId}`);

export const addInterest = (movieId) => api.post(`/api/interests/${movieId}`);

export const removeInterest = (movieId) =>
  api.delete(`/api/interests/${movieId}`);
