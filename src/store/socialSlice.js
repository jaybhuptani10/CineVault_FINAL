import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  searchUsers as searchUsersAPI,
  followUser as followUserAPI,
  unfollowUser as unfollowUserAPI,
  getFollowers as getFollowersAPI,
  getFollowing as getFollowingAPI,
  getUserProfile as getUserProfileAPI,
  getFeed as getFeedAPI,
} from "../services/socialService";

// ==================== ASYNC THUNKS ====================

// Search users
export const searchUsers = createAsyncThunk(
  "social/searchUsers",
  async (query, { rejectWithValue }) => {
    try {
      return await searchUsersAPI(query);
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);

// Follow user
export const followUser = createAsyncThunk(
  "social/followUser",
  async (userId, { rejectWithValue }) => {
    try {
      await followUserAPI(userId);
      return userId;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);

// Unfollow user
export const unfollowUser = createAsyncThunk(
  "social/unfollowUser",
  async (userId, { rejectWithValue }) => {
    try {
      await unfollowUserAPI(userId);
      return userId;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);

// Get followers
export const getFollowers = createAsyncThunk(
  "social/getFollowers",
  async (userId, { rejectWithValue }) => {
    try {
      return await getFollowersAPI(userId);
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);

// Get following
export const getFollowing = createAsyncThunk(
  "social/getFollowing",
  async (userId, { rejectWithValue }) => {
    try {
      return await getFollowingAPI(userId);
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);

// Get user profile
export const getUserProfile = createAsyncThunk(
  "social/getUserProfile",
  async (userId, { rejectWithValue }) => {
    try {
      return await getUserProfileAPI(userId);
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);

// Get activity feed
export const getFeed = createAsyncThunk(
  "social/getFeed",
  async (_, { rejectWithValue }) => {
    try {
      return await getFeedAPI();
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);

// ==================== SLICE ====================

const socialSlice = createSlice({
  name: "social",
  initialState: {
    // Search
    searchResults: [],
    searchLoading: false,
    searchError: null,

    // Follow
    followers: [],
    following: [],
    followLoading: false,
    followError: null,

    // User Profile
    viewedProfile: null,
    profileLoading: false,
    profileError: null,

    // Activity Feed
    feed: [],
    feedLoading: false,
    feedError: null,
    lastFeedFetch: null,
  },
  reducers: {
    clearSearchResults: (state) => {
      state.searchResults = [];
    },
    clearViewedProfile: (state) => {
      state.viewedProfile = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Search users
      .addCase(searchUsers.pending, (state) => {
        state.searchLoading = true;
        state.searchError = null;
      })
      .addCase(searchUsers.fulfilled, (state, action) => {
        state.searchLoading = false;
        state.searchResults = action.payload;
      })
      .addCase(searchUsers.rejected, (state, action) => {
        state.searchLoading = false;
        state.searchError = action.payload;
      })

      // Follow user
      .addCase(followUser.fulfilled, (state, action) => {
        state.following.push({ userId: action.payload });
      })

      // Unfollow user
      .addCase(unfollowUser.fulfilled, (state, action) => {
        state.following = state.following.filter(
          (f) => f.userId !== action.payload,
        );
      })

      // Get followers
      .addCase(getFollowers.pending, (state) => {
        state.followLoading = true;
      })
      .addCase(getFollowers.fulfilled, (state, action) => {
        state.followLoading = false;
        state.followers = action.payload;
      })
      .addCase(getFollowers.rejected, (state, action) => {
        state.followLoading = false;
        state.followError = action.payload;
      })

      // Get following
      .addCase(getFollowing.pending, (state) => {
        state.followLoading = true;
      })
      .addCase(getFollowing.fulfilled, (state, action) => {
        state.followLoading = false;
        state.following = action.payload;
      })
      .addCase(getFollowing.rejected, (state, action) => {
        state.followLoading = false;
        state.followError = action.payload;
      })

      // Get user profile
      .addCase(getUserProfile.pending, (state) => {
        state.profileLoading = true;
        state.profileError = null;
      })
      .addCase(getUserProfile.fulfilled, (state, action) => {
        state.profileLoading = false;
        state.viewedProfile = action.payload;
      })
      .addCase(getUserProfile.rejected, (state, action) => {
        state.profileLoading = false;
        state.profileError = action.payload;
      })

      // Get feed
      .addCase(getFeed.pending, (state) => {
        state.feedLoading = true;
        state.feedError = null;
      })
      .addCase(getFeed.fulfilled, (state, action) => {
        state.feedLoading = false;
        // Backend responds with { feed: [...] }
        const payload = action.payload;
        state.feed = Array.isArray(payload) ? payload : payload?.feed || [];
        state.lastFeedFetch = Date.now();
      })
      .addCase(getFeed.rejected, (state, action) => {
        state.feedLoading = false;
        state.feedError = action.payload;
      });
  },
});

export const { clearSearchResults, clearViewedProfile } = socialSlice.actions;
export default socialSlice.reducer;
