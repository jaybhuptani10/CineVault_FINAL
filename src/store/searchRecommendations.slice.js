import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import apiClient from "../services/apiClient";

import axios from "axios";
import { TMDB_API } from "../services/tmdb";

export const fetchSearchRecommendations = createAsyncThunk(
  "searchRecommendations/fetch",
  async (_, { rejectWithValue }) => {
    try {
      // 1. Get seed query from backend
      const response = await apiClient.get("/api/recommendations/search-based");
      const query = response.data.query;

      if (!query) {
        // No search history, return empty
        return { basedOn: [], recommendations: [] };
      }

      // 2. Fetch movies from TMDB

      const tmdbResponse = await axios.get(
        `${TMDB_API}/search/movie`,
        {
          params: {
            query: query,
            include_adult: false,
            language: "en-US",
            page: 1,
          },
        },
      );

      const recommendations = tmdbResponse.data.results
        .slice(0, 10)
        .map((movie) => ({
          tmdbMovieId: movie.id,
          title: movie.title,
          poster: movie.poster_path
            ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
            : null,
          releaseYear: movie.release_date?.split("-")[0],
          overview: movie.overview,
        }));

      return {
        basedOn: [query],
        recommendations,
      };
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);

const searchRecommendationsSlice = createSlice({
  name: "searchRecommendations",
  initialState: {
    basedOn: [],
    recommendations: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchSearchRecommendations.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSearchRecommendations.fulfilled, (state, action) => {
        state.loading = false;
        state.basedOn = action.payload.basedOn || [];
        state.recommendations = action.payload.recommendations || [];
      })
      .addCase(fetchSearchRecommendations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default searchRecommendationsSlice.reducer;
