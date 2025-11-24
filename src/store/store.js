import { configureStore } from "@reduxjs/toolkit";
import moviesReducer from "./moviesSlice";
import authReducer from "./authSlice";
import { tmdbApi } from "./MovieDetailSlice";
import favouriteMoviesReducer from "./favouriteMoviesSlice"; // Import your RTK Query API slice
import userMoviesReducer from "./userMovieSlice";
import userReducer from "./userSlice";
import userActivityReducer from "./userActivitySlice";

const store = configureStore({
  reducer: {
    movies: moviesReducer,
    user: userReducer,
    [tmdbApi.reducerPath]: tmdbApi.reducer, // Add this line
    auth: authReducer, // Add this line
    favorites: favouriteMoviesReducer, // Add this line
    userActivity: userActivityReducer,
    userMovies: userMoviesReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(tmdbApi.middleware), // Add this line
});

export default store;
