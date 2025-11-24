import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getRecentActivity } from "../services/activityService";

export const fetchUserActivity = createAsyncThunk(
  "user/fetchActivity",
  async (_, { rejectWithValue }) => {
    try {
      const activities = await getRecentActivity();
      return activities;
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

const userActivitySlice = createSlice({
  name: "userActivity",
  initialState: {
    items: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchUserActivity.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUserActivity.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchUserActivity.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to load activity";
      });
  },
});

export default userActivitySlice.reducer;
