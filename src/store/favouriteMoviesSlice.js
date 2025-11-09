import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

// Thunk to fetch favorite movies for current user.
export const fetchFavorites = createAsyncThunk(
  "favorites/fetchFavorites",
  async (_, { getState, rejectWithValue }) => {
    try {
      const token = getState()?.auth?.token || localStorage.getItem("token");
      if (!token) return rejectWithValue("No auth token");

      const res = await axios.get("/user/favorites", {
        headers: { Authorization: `Bearer ${token}` },
      });
      console.log("Fetched favorites:", res.data);

      // backend returns { success: true, favorites }
      return res.data?.favorites ?? res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);

const initialState = {
  favorites: [],
  loading: false,
  error: null,
};

const favouriteMoviesSlice = createSlice({
  name: "favorites",
  initialState,
  reducers: {
    clearFavorites(state) {
      state.favorites = [];
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFavorites.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchFavorites.fulfilled, (state, action) => {
        state.loading = false;
        state.favorites = action.payload || [];
      })
      .addCase(fetchFavorites.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      });
  },
});

export const { clearFavorites } = favouriteMoviesSlice.actions;
export default favouriteMoviesSlice.reducer;
