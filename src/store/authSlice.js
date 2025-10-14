import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  user: null,
  token: null,
  isAuthenticated: false,
  loading: false,
  error: null,
};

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
    },
    registerSuccess(state, action) {
      const payload = action.payload || {};
      state.user = payload.user || payload;
      state.token = payload.token || null;
      state.isAuthenticated = true;
      state.loading = false;
      state.error = null;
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
    },
  },
});

export const { setLoading, loginSuccess, registerSuccess, setError, logout } =
  authSlice.actions;
export default authSlice.reducer;
