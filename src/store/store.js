import { configureStore } from "@reduxjs/toolkit";
import moviesReducer from "./moviesSlice";
import { tmdbApi } from "./MovieDetailSlice"; // Import your RTK Query API slice

const store = configureStore({
  reducer: {
    movies: moviesReducer,
    [tmdbApi.reducerPath]: tmdbApi.reducer, // Add this line
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(tmdbApi.middleware), // Add this line
});

export default store;
