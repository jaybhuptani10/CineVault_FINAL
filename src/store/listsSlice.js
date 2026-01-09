import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  getUserLists as getUserListsAPI,
  getListDetails as getListDetailsAPI,
  createList as createListAPI,
  addMovieToList as addMovieToListAPI,
  deleteList as deleteListAPI,
  updateList as updateListAPI,
  removeMovieFromList as removeMovieFromListAPI,
} from "../services/listService";

// Async thunk to fetch all user lists with details
export const fetchUserLists = createAsyncThunk(
  "lists/fetchUserLists",
  async (userId, { rejectWithValue }) => {
    try {
      // Fetch list summaries
      const lists = await getUserListsAPI(userId);

      // Fetch details for each list in parallel
      const detailedListsPromises = lists.map(async (list) => {
        const listId = list._id || list.id || list.listId;
        try {
          const detailedList = await getListDetailsAPI(userId, listId);
          return detailedList;
        } catch (error) {
          console.error(`Error fetching details for list ${listId}:`, error);
          // Return the summary if details fail
          return list;
        }
      });

      const detailedLists = await Promise.all(detailedListsPromises);
      return detailedLists;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// Async thunk to create a new list
export const createNewList = createAsyncThunk(
  "lists/createNewList",
  async ({ name, description, isPrivate, userId }, { rejectWithValue }) => {
    try {
      const newList = await createListAPI(name, description, isPrivate);
      const listId = newList._id || newList.id || newList.listId;

      // Fetch the full details of the newly created list
      const detailedList = await getListDetailsAPI(userId, listId);
      return detailedList;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// Async thunk to add a movie to a list
export const addMovieToList = createAsyncThunk(
  "lists/addMovieToList",
  async ({ listId, movieData, userId }, { rejectWithValue }) => {
    try {
      await addMovieToListAPI(listId, movieData);

      // Fetch updated list details
      const updatedList = await getListDetailsAPI(userId, listId);
      return updatedList;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// Async thunk to remove a movie from a list
export const removeMovieFromList = createAsyncThunk(
  "lists/removeMovieFromList",
  async ({ listId, movieId, userId }, { rejectWithValue }) => {
    try {
      await removeMovieFromListAPI(listId, movieId);

      // Fetch updated list details
      const updatedList = await getListDetailsAPI(userId, listId);
      return updatedList;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// Async thunk to delete a list
export const deleteListThunk = createAsyncThunk(
  "lists/deleteList",
  async (listId, { rejectWithValue }) => {
    try {
      await deleteListAPI(listId);
      return listId;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// Async thunk to update a list
export const updateListThunk = createAsyncThunk(
  "lists/updateList",
  async (
    { listId, name, description, isPrivate, userId },
    { rejectWithValue }
  ) => {
    try {
      await updateListAPI(listId, name, description, isPrivate);

      // Fetch updated list details
      const updatedList = await getListDetailsAPI(userId, listId);
      return updatedList;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

const listsSlice = createSlice({
  name: "lists",
  initialState: {
    lists: [],
    loading: false,
    error: null,
    lastFetched: null,
  },
  reducers: {
    clearLists: (state) => {
      state.lists = [];
      state.lastFetched = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch user lists
      .addCase(fetchUserLists.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUserLists.fulfilled, (state, action) => {
        state.loading = false;
        state.lists = action.payload;
        state.lastFetched = Date.now();
      })
      .addCase(fetchUserLists.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Create new list
      .addCase(createNewList.fulfilled, (state, action) => {
        state.lists.push(action.payload);
      })

      // Add movie to list
      .addCase(addMovieToList.fulfilled, (state, action) => {
        const index = state.lists.findIndex(
          (list) =>
            (list._id || list.id || list.listId) ===
            (action.payload._id || action.payload.id || action.payload.listId)
        );
        if (index !== -1) {
          state.lists[index] = action.payload;
        }
      })

      // Remove movie from list
      .addCase(removeMovieFromList.fulfilled, (state, action) => {
        const index = state.lists.findIndex(
          (list) =>
            (list._id || list.id || list.listId) ===
            (action.payload._id || action.payload.id || action.payload.listId)
        );
        if (index !== -1) {
          state.lists[index] = action.payload;
        }
      })

      // Delete list
      .addCase(deleteListThunk.fulfilled, (state, action) => {
        state.lists = state.lists.filter(
          (list) => (list._id || list.id || list.listId) !== action.payload
        );
      })

      // Update list
      .addCase(updateListThunk.fulfilled, (state, action) => {
        const index = state.lists.findIndex(
          (list) =>
            (list._id || list.id || list.listId) ===
            (action.payload._id || action.payload.id || action.payload.listId)
        );
        if (index !== -1) {
          state.lists[index] = action.payload;
        }
      });
  },
});

export const { clearLists } = listsSlice.actions;
export default listsSlice.reducer;
