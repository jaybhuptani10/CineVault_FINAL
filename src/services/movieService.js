import axios from "axios";

const API = `${import.meta.env.VITE_BACKEND_URL}/movies`;

export const addToWatchlist = async (movieData) => {
  const token = localStorage.getItem("token");

  const res = await axios.post(`${API}/watchlist`, movieData, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};

export const markAsWatched = async (movieData) => {
  const token = localStorage.getItem("token");
  console.log("Calling markAsWatched with movieId:", movieData.movieId);

  const res = await axios.patch(
    `${API}/watched/${movieData.movieId}`,
    movieData,
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );
  console.log("Marked as watched:", res.data);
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
export const submitReview = async (movieId, reviewText, rating = null) => {
  const token = localStorage.getItem("token");
  const res = await axios.post(
    `/movies/review/${movieId}`,
    { reviewText, rating },
    { headers: { Authorization: `Bearer ${token}` } },
  );
  return res.data.movie;
};
