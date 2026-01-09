// src/services/authService.js
import axios from "axios";

const API_URL = "/user";

export const registerUser = async (formData) => {
  const response = await axios.post(`${API_URL}/register`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data; // just return data, no dispatch here
};

export const loginUser = async (data) => {
  const response = await axios.post(`${API_URL}/login`, data);

  return response.data; // just return data, no dispatch here
};

export const updateUserProfile = async (userId, formData) => {
  const token = localStorage.getItem("token");
  const response = await axios.patch(`${API_URL}/${userId}`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};
