import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
const TMDB_V3_KEY = import.meta.env.VITE_TMDB_API_KEY;
// Async thunk remains the same
export const fetchMovies = createAsyncThunk(
  "movies/fetchMovies",
  async (endpoint, { rejectWithValue }) => {
    try {
      console.log("Using TMDB v3 API Key:", TMDB_V3_KEY);
      if (!TMDB_V3_KEY) {
        return rejectWithValue("TMDB v3 API key missing");
      }

      const response = await axios.get(
        `https://api.themoviedb.org/3/movie/${endpoint}`,
        {
          params: {
            api_key: TMDB_V3_KEY, // 🔥 v3 key here
            language: "en-US",
            page: 1,
          },
        }
      );
      console.log("Fetched movies from endpoint:", endpoint, response.data);
      return response.data.results;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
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
