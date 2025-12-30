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

// Async thunk to fetch genre-based recommendations
export const fetchGenreBasedRecommendations = createAsyncThunk(
  "genreBasedRecommend/fetchGenreBasedRecommendations",
  async (_, { rejectWithValue }) => {
    try {
      // First, get the seed movie from backend
      const seedResponse = await api.get(
        "/api/recommendations/because-you-watched"
      );
      const seed = seedResponse.data.seed;

      if (!seed || !seed.movieId) {
        return rejectWithValue("Invalid seed data from backend");
      }

      // Then, fetch genre-based recommendations from backend
      const recommendationsResponse = await api.get(
        `/api/recommendations/genre-based/${seed.movieId}`
      );
      const recommendations =
        recommendationsResponse.data.movies ||
        recommendationsResponse.data.recommendations ||
        recommendationsResponse.data ||
        [];

      return {
        seed,
        recommendations,
      };
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export default genreBasedRecommendSlice.reducer;
