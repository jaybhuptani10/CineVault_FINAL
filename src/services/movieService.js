import axios from "axios";
import { API_BASE } from "./baseUrl";

const API = `${API_BASE}/movies`;

export const addToWatchlist = async (movieData) => {
  const token = localStorage.getItem("token");

  const res = await axios.post(`${API}/watchlist`, movieData, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};

export const markAsWatched = async (movieData) => {
  const token = localStorage.getItem("token");

  const res = await axios.patch(
    `${API}/watched/${movieData.movieId}`,
    movieData,
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );
  return res.data;
};

export const rateMovie = async (movieId, rating) => {
  const token = localStorage.getItem("token");
  const res = await axios.patch(
    `${API}/rate/${movieId}`,
    { rating },
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );
  return res.data;
};

export const removeMovie = async (movieId) => {
  const token = localStorage.getItem("token");
  const res = await axios.delete(`${API}/${movieId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};

export const getUserMovies = async () => {
  const token = localStorage.getItem("token");
  const res = await axios.get(`${API}/mine`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data.movies;
};
export const toggleFavourite = async (movieId, isFavourite) => {
  const token = localStorage.getItem("token");
  const res = await axios.patch(
    `${API}/favourite/${movieId}`,
    { isFavourite },
    { headers: { Authorization: `Bearer ${token}` } },
  );
  return res.data;
};

export const submitReview = async (movieId, reviewText, rating = null) => {
  const token = localStorage.getItem("token");
  const res = await axios.post(
    `/movies/review/${movieId}`,
    { reviewText, rating },
    { headers: { Authorization: `Bearer ${token}` } },
  );
  return res.data.movie;
};
