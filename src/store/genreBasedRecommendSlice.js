import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../services/apiClient";

const genreBasedRecommendSlice = createSlice({
  name: "genreBasedRecommend",
  initialState: {
    seed: null,
    recommendations: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchGenreBasedRecommendations.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchGenreBasedRecommendations.fulfilled, (state, action) => {
        state.loading = false;
        state.seed = action.payload.seed;
        state.recommendations = action.payload.recommendations;
      })
      .addCase(fetchGenreBasedRecommendations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

import axios from "axios";
const TMDB_V3_KEY = import.meta.env.VITE_TMDB_API_KEY;

// Async thunk to fetch genre-based recommendations
export const fetchGenreBasedRecommendations = createAsyncThunk(
  "genreBasedRecommend/fetchGenreBasedRecommendations",
  async (_, { rejectWithValue }) => {
    try {
      // First, get the seed movie from backend
      const seedResponse = await api.get(
        "/api/recommendations/because-you-watched",
      );
      const seed = seedResponse.data.seed;

      if (!seed || !seed.movieId) {
        return rejectWithValue("Invalid seed data from backend");
      }

      // Then, fetch genre-based recommendations from TMDB directly
      if (!TMDB_V3_KEY) {
        return rejectWithValue("TMDB API Key missing");
      }

      const tmdbResponse = await axios.get(
        `https://api.themoviedb.org/3/movie/${seed.movieId}/recommendations`,
        {
          params: {
            api_key: TMDB_V3_KEY,
            language: "en-US",
            page: 1,
          },
        },
      );

      // Map to match the schema expected by Home.jsx (movieId vs id)
      const recommendations = tmdbResponse.data.results.map((movie) => ({
        movieId: movie.id,
        title: movie.title,
        poster: `https://image.tmdb.org/t/p/w500${movie.poster_path}`,
        releaseYear: movie.release_date?.split("-")[0],
        voteAverage: movie.vote_average,
      }));

      return {
        seed,
        recommendations,
      };
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);

export default genreBasedRecommendSlice.reducer;
