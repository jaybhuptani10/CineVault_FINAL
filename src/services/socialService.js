import axios from "axios";

const API_URL = import.meta.env.VITE_BACKEND_URL;

// Get auth token
const getAuthHeader = () => {
  const token = localStorage.getItem("token");
  return { Authorization: `Bearer ${token}` };
};

// ==================== USER SEARCH ====================
export const searchUsers = async (query) => {
  try {
    console.log("🔍 Searching for:", query);
    console.log("📍 API URL:", `${API_URL}/user/search?query=${query}`);
    console.log(
      "🔑 Token:",
      localStorage.getItem("token") ? "Present" : "Missing",
    );

    const response = await axios.get(`${API_URL}/user/search?query=${query}`, {
      headers: getAuthHeader(),
    });

    console.log("✅ Search response:", response.data);
    return response.data;
  } catch (error) {
    console.error("❌ Search error:", error);
    console.error("❌ Error response:", error.response?.data);
    console.error("❌ Error status:", error.response?.status);
    throw error;
  }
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
  console.log(response.data);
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
  const response = await axios.get(`${API_URL}/feed`, {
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
