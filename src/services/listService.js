import axios from "axios";
import { API_BASE } from "./baseUrl";

const API_URL = `${API_BASE}/api`;

// Create a new list
export const createList = async (name, description, isPrivate) => {
  const token = localStorage.getItem("token");
  const response = await axios.post(
    `${API_URL}/lists`,
    {
      name,
      description,
      isPrivate,
    },
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );
  return response.data;
};

// Get all lists for a user
export const getUserLists = async (userId) => {
  const token = localStorage.getItem("token");
  const response = await axios.get(`${API_URL}/lists/user/${userId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

// Get details of a specific list
export const getListDetails = async (userId, listId) => {
  const token = localStorage.getItem("token");
  const response = await axios.get(`${API_URL}/lists/${userId}/${listId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

// Add movie to a list
export const addMovieToList = async (listId, movieData) => {
  const token = localStorage.getItem("token");
  // movieData should be: { movieId, title, poster }
  const response = await axios.post(
    `${API_URL}/lists/${listId}/movies`,
    movieData,
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );
  return response.data;
};

// Remove movie from list
export const removeMovieFromList = async (listId, movieId) => {
  const token = localStorage.getItem("token");
  const response = await axios.delete(
    `${API_URL}/lists/${listId}/movies/${movieId}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );
  return response.data;
};

// Delete a list
export const deleteList = async (listId) => {
  const token = localStorage.getItem("token");
  const response = await axios.delete(`${API_URL}/lists/${listId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

// Update list details
export const updateList = async (
  listId,
  name,
  description,
  isPrivate,
  coverImage,
) => {
  const token = localStorage.getItem("token");
  const response = await axios.patch(
    `${API_URL}/lists/${listId}`,
    {
      name,
      description,
      isPrivate,
      coverImage,
    },
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );
  return response.data;
};

// Upload list cover image
export const uploadListCover = async (file) => {
  const token = localStorage.getItem("token");
  const formData = new FormData();
  formData.append("image", file);

  const response = await axios.post(`${API_URL}/lists/upload`, formData, {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};
