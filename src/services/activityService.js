// src/services/activityService.js
import api from "./apiClient";

export const getRecentActivity = async () => {
  const res = await api.get("/activity/recent");
  return res.data.activities; // [{ type, movieId, title, timestamp, ... }, ...]
};
