// api/tmdbApi.js
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const tmdbApi = createApi({
  reducerPath: "tmdbApi",
  baseQuery: fetchBaseQuery({
    baseUrl: "https://api.themoviedb.org/3/",
    prepareHeaders: (headers) => {
      const token = import.meta.env.VITE_TMDB_BEARER_TOKEN;
      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }
      headers.set("accept", "application/json");
      return headers;
    },
  }),
  endpoints: (builder) => ({
    getMovieDetails: builder.query({
      query: (movie_id) => `movie/${movie_id}?language=en-US`,
    }),
    getMovieCredits: builder.query({
      query: (movie_id) => `movie/${movie_id}/credits?language=en-US`,
    }),
    getMovieImages: builder.query({
      query: (movie_id) => `movie/${movie_id}/images`,
    }),
    getMovieKeywords: builder.query({
      query: (movie_id) => `movie/${movie_id}/keywords`,
    }),
    getMovieRecommendations: builder.query({
      query: (movie_id) =>
        `movie/${movie_id}/recommendations?language=en-US&page=1`,
    }),
    getMovieReviews: builder.query({
      query: (movie_id) => `movie/${movie_id}/reviews?language=en-US&page=1`,
    }),
    getMovieSimilar: builder.query({
      query: (movie_id) => `movie/${movie_id}/similar?language=en-US&page=1`,
    }),
    getMovieVideos: builder.query({
      query: (movie_id) => `movie/${movie_id}/videos?language=en-US`,
    }),
    getMovieWatchProviders: builder.query({
      query: (movie_id) => `movie/${movie_id}/watch/providers`,
    }),
  }),
});

export const {
  useGetMovieDetailsQuery,
  useGetMovieCreditsQuery,
  useGetMovieImagesQuery,
  useGetMovieKeywordsQuery,
  useGetMovieRecommendationsQuery,
  useGetMovieReviewsQuery,
  useGetMovieSimilarQuery,
  useGetMovieVideosQuery,
  useGetMovieWatchProvidersQuery,
} = tmdbApi;
