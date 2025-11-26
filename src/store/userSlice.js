// src/store/userSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

// 👉 Fetch user profile
export const fetchUserProfile = createAsyncThunk(
  "user/fetchProfile",
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("/profile/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.data.user;
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

// 👉 Fetch stats
export const fetchUserStats = createAsyncThunk(
  "user/fetchStats",
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("/movies/stats", {
        headers: { Authorization: `Bearer ${token}` },
      });

      return res.data.stats;
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);
//HEJJDJJ
// 👉 Fetch user movies
export const fetchUserMovies = createAsyncThunk(
  "user/fetchUserMovies",
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("/movies/mine", {
        headers: { Authorization: `Bearer ${token}` },
      });
      console.log("Fetched user movies:", res.data);
      return res.data.movies; // check structure
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

// 👉 Fetch favorite movies
export const fetchFavoriteMovies = createAsyncThunk(
  "user/fetchFavorites",
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("/movies/favourites", {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.data.favourites; // check structure
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

// ----------------------------------------------------------

const userSlice = createSlice({
  name: "user",
  initialState: {
    profile: null,
    stats: null,
    userMovies: [],
    favourites: [],
    loading: false,
    error: null,
  },
  reducers: {
    logoutUser: (state) => {
      state.profile = null;
      state.userMovies = [];
      state.favourites = [];
      state.stats = null;
      localStorage.removeItem("token");
    },
  },
  extraReducers: (builder) => {
    // 🔹 Profile
    builder
      .addCase(fetchUserProfile.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchUserProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.profile = action.payload;
      })
      .addCase(fetchUserProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // 🔹 Stats
    builder
      .addCase(fetchUserStats.fulfilled, (state, action) => {
        state.stats = action.payload;
      })
      .addCase(fetchUserStats.rejected, (state, action) => {
        state.error = action.payload;
      });

    // 🔹 Movies
    builder
      .addCase(fetchUserMovies.fulfilled, (state, action) => {
        state.userMovies = action.payload;
      })
      .addCase(fetchUserMovies.rejected, (state, action) => {
        state.error = action.payload;
      });

    // 🔹 Favourites
    builder
      .addCase(fetchFavoriteMovies.fulfilled, (state, action) => {
        state.favourites = action.payload;
      })
      .addCase(fetchFavoriteMovies.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { logoutUser } = userSlice.actions;
export default userSlice.reducer;
