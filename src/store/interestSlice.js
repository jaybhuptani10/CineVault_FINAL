import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import apiClient from "../services/apiClient";
import axios from "axios";
import { TMDB_API } from "../services/tmdb";


export const fetchMostInterested = createAsyncThunk(
  "interest/fetchMostInterested",
  async (_, { rejectWithValue }) => {
    try {
      // 1. Fetch Upcoming from TMDB (Client Side)

      const tmdbResponse = await axios.get(
        `${TMDB_API}/movie/upcoming`,
        {
          params: {
            language: "en-US",
            page: 1,
            region: "IN",
          },
        },
      );

      // TMDB's "upcoming" list includes films that already released; keep only future ones
      const todayStr = new Date().toISOString().slice(0, 10);
      const movies = (tmdbResponse.data.results || []).filter(
        (m) => m.release_date && m.release_date > todayStr,
      );
      const movieIds = movies.map((m) => m.id);

      if (movieIds.length === 0) return [];

      // 2. Fetch Interest Counts from Backend
      const batchResponse = await apiClient.post("/api/interests/batch", {
        movieIds,
      });
      const interestStats = batchResponse.data; // [{ movieId, interestCount, isInterested }]

      // 3. Merge & Sort
      const merged = movies.map((movie) => {
        const stats = interestStats.find(
          (s) => String(s.movieId) === String(movie.id),
        );
        return {
          id: movie.id,
          title: movie.title,
          poster_path: movie.poster_path,
          release_date: movie.release_date,
          interestCount: stats?.interestCount || 0,
        };
      });

      const sorted = merged.sort((a, b) => b.interestCount - a.interestCount);

      return sorted.slice(0, 5);
    } catch (error) {
      // If TMDB fails, we can't show "Most Interested" upcoming
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);

export const toggleInterest = createAsyncThunk(
  "interest/toggle",
  async ({ movieId, isInterested }, { rejectWithValue }) => {
    try {
      if (isInterested) {
        await apiClient.delete(`/api/interests/${movieId}`);
      } else {
        await apiClient.post(`/api/interests/${movieId}`);
      }
      return { movieId, isInterested: !isInterested };
    } catch (error) {
      // If 409 (Already interested), just handle as success or ignore
      if (error.response?.status === 409)
        return { movieId, isInterested: true };
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);

export const fetchInterestStats = createAsyncThunk(
  "interest/fetchStats",
  async (movieId, { rejectWithValue }) => {
    try {
      const response = await apiClient.get(`/api/interests/${movieId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);

export const fetchMyInterests = createAsyncThunk(
  "interest/fetchMine",
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiClient.get("/api/interests/user/me");
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);

const interestSlice = createSlice({
  name: "interest",
  initialState: {
    mostInterested: [],
    loading: false,
    error: null,
    movieInterests: {}, // { movieId: { count: 0, isInterested: false } }
    myInterests: [],
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // My Interests
      .addCase(fetchMyInterests.fulfilled, (state, action) => {
        state.myInterests = action.payload.interests;
      })
      // Most Interested
      .addCase(fetchMostInterested.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchMostInterested.fulfilled, (state, action) => {
        state.loading = false;
        state.mostInterested = action.payload;
      })
      .addCase(fetchMostInterested.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Toggle
      .addCase(toggleInterest.fulfilled, (state, action) => {
        const { movieId, isInterested } = action.payload;

        // Update stats cache
        if (state.movieInterests[movieId]) {
          state.movieInterests[movieId].isInterested = isInterested;
          state.movieInterests[movieId].interestCount += isInterested ? 1 : -1;
        }

        // Update myInterests list
        if (isInterested) {
          // Add if not exists
          const exists = state.myInterests.some(
            (i) => String(i.tmdbMovieId) === String(movieId),
          );
          if (!exists) {
            state.myInterests.push({
              tmdbMovieId: String(movieId),
              type: "INTEREST",
            });
          }
        } else {
          // Remove
          state.myInterests = state.myInterests.filter(
            (i) => String(i.tmdbMovieId) !== String(movieId),
          );
        }
      })
      // Stats
      .addCase(fetchInterestStats.fulfilled, (state, action) => {
        const { movieId, interestCount, isInterested } = action.payload;
        state.movieInterests[movieId] = { interestCount, isInterested };
      });
  },
});

export default interestSlice.reducer;
