import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const token = localStorage.getItem("token");

// Older versions cached the password hash and storage keys in the browser — strip them.
const PRIVATE_FIELDS = ["passwordHash", "PK", "SK", "GSI1PK", "GSI1SK", "searchName"];
const cleanUser = (user) => {
  if (!user || typeof user !== "object") return user;
  const safe = { ...user };
  for (const f of PRIVATE_FIELDS) delete safe[f];
  return safe;
};
const readCachedUser = () => {
  try {
    const raw = JSON.parse(localStorage.getItem("auth"));
    const safe = cleanUser(raw);
    if (raw && PRIVATE_FIELDS.some((f) => f in raw)) {
      localStorage.setItem("auth", JSON.stringify(safe));
    }
    return safe || null;
  } catch {
    return null;
  }
};

// Initial State
const initialState = {
  user: readCachedUser(),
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

      if (!token) return rejectWithValue({ status: 401, message: "Not logged in" });

      // Extract userId from localStorage (you stored the full user in "auth")
      const user = JSON.parse(localStorage.getItem("auth"));
      const userId = user?.userId;

      if (!userId) return rejectWithValue({ status: 401, message: "Not logged in" });

      const response = await axios.get(`/user/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      return response.data;
    } catch (err) {
      return rejectWithValue({
        status: err.response?.status || 0,
        message: err.response?.data?.error || err.message,
      });
    }
  },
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
      state.user = cleanUser(payload.user || payload);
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
      state.user = cleanUser(payload.user || payload);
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
        state.user = cleanUser(action.payload);
        state.isAuthenticated = true;
        localStorage.setItem("auth", JSON.stringify(state.user));
      })
      .addCase(fetchUserProfile.rejected, (state, action) => {
        state.loading = false;
        const { status, message } = action.payload || {};
        state.error = message || null;
        // Only sign out when the server rejected the session or account —
        // a network hiccup or server error keeps the cached login.
        if (status === 401 || status === 404 || (!status && !state.token)) {
          state.user = null;
          state.token = null;
          state.isAuthenticated = false;
          localStorage.removeItem("token");
          localStorage.removeItem("auth");
        }
      });
  },
});

export const { setLoading, loginSuccess, registerSuccess, setError, logout } =
  authSlice.actions;

export default authSlice.reducer;
