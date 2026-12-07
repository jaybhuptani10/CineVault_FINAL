import axios from "axios";
import { API_BASE } from "./baseUrl";

const API_URL = API_BASE;

// Get auth token
const getAuthHeader = () => {
  const token = localStorage.getItem("token");
  return { Authorization: `Bearer ${token}` };
};

// ==================== USER SEARCH ====================
export const searchUsers = async (query) => {
  const response = await axios.get(`${API_URL}/user/search`, {
    params: { query },
    headers: getAuthHeader(),
  });
  return response.data;
};

// ==================== FOLLOW SYSTEM ====================
export const followUser = async (targetUserId) => {
  const response = await axios.post(
    `${API_URL}/follow/${targetUserId}`,
    {},
    {
      headers: getAuthHeader(),
    },
  );
  return response.data;
};

export const unfollowUser = async (targetUserId) => {
  const response = await axios.delete(`${API_URL}/follow/${targetUserId}`, {
    headers: getAuthHeader(),
  });
  return response.data;
};

export const getFollowers = async (userId) => {
  const response = await axios.get(`${API_URL}/follow/${userId}/followers`, {
    headers: getAuthHeader(),
  });
  return response.data;
};

export const getFollowing = async (userId) => {
  const response = await axios.get(`${API_URL}/follow/${userId}/following`, {
    headers: getAuthHeader(),
  });
  return response.data;
};

// ==================== USER PROFILE ====================
export const getUserProfile = async (targetUserId) => {
  const response = await axios.get(`${API_URL}/user/profile/${targetUserId}`, {
    headers: getAuthHeader(),
  });
  return response.data;
};

// ==================== ACTIVITY FEED ====================
export const getFeed = async () => {
  const response = await axios.get(`${API_URL}/api/feed`, {
    headers: getAuthHeader(),
  });
  return response.data;
};

export const getUserActivity = async (userId) => {
  const response = await axios.get(`${API_URL}/feed/user/${userId}`, {
    headers: getAuthHeader(),
  });
  return response.data;
};
