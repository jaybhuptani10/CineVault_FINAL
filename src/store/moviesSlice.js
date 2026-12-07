import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { TMDB_API } from "../services/tmdb";
// Async thunk remains the same
export const fetchMovies = createAsyncThunk(
  "movies/fetchMovies",
  async (arg, { rejectWithValue }) => {
    try {

      const endpoint = typeof arg === "string" ? arg : arg.endpoint;
      const params = typeof arg === "object" ? arg.params : {};

      const response = await axios.get(
        `${TMDB_API}/movie/${endpoint}`,
        {
          params: {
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
