import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import api from "../services/apiClient";

const TMDB_V3_KEY = import.meta.env.VITE_TMDB_API_KEY;

// Async thunk to fetch recommendations because you watched
export const fetchRecommendationsBecauseYouWatched = createAsyncThunk(
  "recommendMovies/fetchRecommendationsBecauseYouWatched",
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

      // Then, fetch recommendations from TMDB using the seed movieId

      if (!TMDB_V3_KEY) {
        return rejectWithValue("TMDB v3 API key missing");
      }
      console.log(seed);
      const recommendationsResponse = await axios.get(
        `https://api.themoviedb.org/3/movie/${seed.movieId}/recommendations`,
        {
          params: {
            api_key: TMDB_V3_KEY,
            language: "en-US",
            page: 1,
          },
        }
      );
      console.log("Recommendations Response:", recommendationsResponse.data);

      return {
        seed,
        recommendations: recommendationsResponse.data.results,
      };
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

const recommendMovieSlice = createSlice({
  name: "recommendMovies",
  initialState: {
    seed: null,
    recommendations: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchRecommendationsBecauseYouWatched.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchRecommendationsBecauseYouWatched.fulfilled,
        (state, action) => {
          state.loading = false;
          state.seed = action.payload.seed;
          state.recommendations = action.payload.recommendations;
        }
      )
      .addCase(
        fetchRecommendationsBecauseYouWatched.rejected,
        (state, action) => {
          state.loading = false;
          state.error = action.payload;
        }
      );
  },
});

export default recommendMovieSlice.reducer;
