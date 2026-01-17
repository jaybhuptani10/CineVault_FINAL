import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
const TMDB_V3_KEY = import.meta.env.VITE_TMDB_API_KEY;
// Async thunk remains the same
export const fetchMovies = createAsyncThunk(
  "movies/fetchMovies",
  async (arg, { rejectWithValue }) => {
    try {
      if (!TMDB_V3_KEY) {
        return rejectWithValue("TMDB v3 API key missing");
      }

      const endpoint = typeof arg === "string" ? arg : arg.endpoint;
      const params = typeof arg === "object" ? arg.params : {};

      const response = await axios.get(
        `https://api.themoviedb.org/3/movie/${endpoint}`,
        {
          params: {
            api_key: TMDB_V3_KEY,
            language: "en-US",
            page: 1,
            ...params,
          },
        },
      );

      return response.data.results;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);

const moviesSlice = createSlice({
  name: "movies",
  initialState: {
    moviesByEndpoint: {},
    loadingByEndpoint: {},
    errorByEndpoint: {},
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchMovies.pending, (state, action) => {
        const arg = action.meta.arg;
        const key = typeof arg === "string" ? arg : arg.key || arg.endpoint;
        state.loadingByEndpoint[key] = true;
        state.errorByEndpoint[key] = null;
      })
      .addCase(fetchMovies.fulfilled, (state, action) => {
        const arg = action.meta.arg;
        const key = typeof arg === "string" ? arg : arg.key || arg.endpoint;
        state.loadingByEndpoint[key] = false;
        state.moviesByEndpoint[key] = action.payload;
      })
      .addCase(fetchMovies.rejected, (state, action) => {
        const arg = action.meta.arg;
        const key = typeof arg === "string" ? arg : arg.key || arg.endpoint;
        state.loadingByEndpoint[key] = false;
        state.errorByEndpoint[key] = action.payload;
      });
  },
});

export default moviesSlice.reducer;
