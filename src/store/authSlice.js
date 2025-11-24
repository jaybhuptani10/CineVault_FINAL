import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const token = localStorage.getItem("token");

// Initial State
const initialState = {
  user: JSON.parse(localStorage.getItem("auth")) || null,
  token: token,
  isAuthenticated: !!token,
  loading: false,
  error: null,
};

// Fetch user profile (by token)
export const fetchUserProfile = createAsyncThunk(
  "auth/fetchUserProfile",
  async (_, { getState, rejectWithValue }) => {
    try {
      const token = getState()?.auth?.token || localStorage.getItem("token");

      if (!token) return rejectWithValue("No authentication token found");

      // Extract userId from localStorage (you stored the full user in "auth")
      const user = JSON.parse(localStorage.getItem("auth"));
      const userId = user?.userId;

      if (!userId) return rejectWithValue("User ID not found");

      const response = await axios.get(`/user/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      console.log("Fetched user profile:", response.data);

      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setLoading(state, action) {
      state.loading = action.payload;
    },
    loginSuccess(state, action) {
      const payload = action.payload || {};
      state.user = payload.user || payload;
      state.token = payload.token || null;
      state.isAuthenticated = true;
      state.loading = false;
      state.error = null;

      // persist
      localStorage.setItem("token", state.token);
      localStorage.setItem("auth", JSON.stringify(state.user));
    },
    registerSuccess(state, action) {
      const payload = action.payload || {};
      state.user = payload.user || payload;
      state.token = payload.token || null;
      state.isAuthenticated = true;
      state.loading = false;
      state.error = null;

      // persist
      localStorage.setItem("token", state.token);
      localStorage.setItem("auth", JSON.stringify(state.user));
    },
    setError(state, action) {
      state.error = action.payload;
      state.loading = false;
    },
    logout(state) {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.error = null;
      localStorage.removeItem("token");
      localStorage.removeItem("auth");
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUserProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUserProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(fetchUserProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.isAuthenticated = false;
      });
  },
});

export const { setLoading, loginSuccess, registerSuccess, setError, logout } =
  authSlice.actions;

export default authSlice.reducer;
