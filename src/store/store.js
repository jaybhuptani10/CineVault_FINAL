import { configureStore } from "@reduxjs/toolkit";
import moviesReducer from "./moviesSlice";
import authReducer from "./authSlice";
import { tmdbApi } from "./MovieDetailSlice";
import favouriteMoviesReducer from "./favouriteMoviesSlice"; // Import your RTK Query API slice
import userMoviesReducer from "./userMovieSlice";
import userReducer from "./userSlice";
import userActivityReducer from "./userActivitySlice";
import searchRecommendationsReducer from "./searchRecommendations.slice";
import recommendMovieReducer from "./recommendMovieSlice";
import genreBasedRecommendReducer from "./genreBasedRecommendSlice";
import listsReducer from "./listsSlice";
import socialReducer from "./socialSlice";
import interestReducer from "./interestSlice";

const store = configureStore({
  reducer: {
    movies: moviesReducer,
    user: userReducer,
    [tmdbApi.reducerPath]: tmdbApi.reducer, // Add this line
    auth: authReducer, // Add this line
    favorites: favouriteMoviesReducer, // Add this line
    userActivity: userActivityReducer,
    userMovies: userMoviesReducer,
    searchRecommendations: searchRecommendationsReducer,
    recommendMovies: recommendMovieReducer,
    genreBasedRecommend: genreBasedRecommendReducer,
    lists: listsReducer,
    social: socialReducer,
    interest: interestReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(tmdbApi.middleware), // Add this line
});

export default store;
