import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

// Async thunk remains the same
export const fetchMovies = createAsyncThunk(
  "movies/fetchMovies",
  async (endpoint, { rejectWithValue }) => {
    try {
      const token = import.meta.env.VITE_TMDB_BEARER_TOKEN;
      const url = `https://api.themoviedb.org/3/movie/${endpoint}?language=en-US&page=1`;
      const options = {
        method: "GET",
        url,
        headers: {
          accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      };
      const response = await axios.request(options);
      return response.data.results;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

const moviesSlice = createSlice({
  name: "movies",
  initialState: {
    moviesByEndpoint: {}, // Store movies keyed by endpoint
    loadingByEndpoint: {}, // Store loading states keyed by endpoint
    errorByEndpoint: {}, // Store errors keyed by endpoint
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchMovies.pending, (state, action) => {
        const endpoint = action.meta.arg;
        state.loadingByEndpoint[endpoint] = true;
        state.errorByEndpoint[endpoint] = null;
      })
      .addCase(fetchMovies.fulfilled, (state, action) => {
        const endpoint = action.meta.arg;
        state.loadingByEndpoint[endpoint] = false;
        state.moviesByEndpoint[endpoint] = action.payload;
      })
      .addCase(fetchMovies.rejected, (state, action) => {
        const endpoint = action.meta.arg;
        state.loadingByEndpoint[endpoint] = false;
        state.errorByEndpoint[endpoint] = action.payload;
      });
  },
});

export default moviesSlice.reducer;
