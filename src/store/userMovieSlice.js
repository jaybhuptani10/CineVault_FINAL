// src/store/userMoviesSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

// Fetch all movies related to the user
export const fetchUserMovies = createAsyncThunk(
  "movies/fetchUserMovies",
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get("/movies/mine", {
        headers: { Authorization: `Bearer ${token}` },
      });
      console.log("🟢 Fetched user movies:", res.data);
      return res.data; // IMPORTANT: verify this format
    } catch (error) {
      console.error("🔴 Error fetching user movies", error.response?.data);
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

const userMoviesSlice = createSlice({
  name: "userMovies",
  initialState: { movies: [], loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchUserMovies.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchUserMovies.fulfilled, (state, action) => {
        state.loading = false;
        state.movies = Array.isArray(action.payload)
          ? action.payload
          : action.payload?.movies || [];
      })
      .addCase(fetchUserMovies.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default userMoviesSlice.reducer;
