// src/services/activityService.js
import axios from "axios";

export const getRecentActivity = async () => {
  const token = localStorage.getItem("token");

  const res = await axios.get("/activity/recent", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return res.data.activities; // [{ type, movieId, title, timestamp, ... }, ...]
};
