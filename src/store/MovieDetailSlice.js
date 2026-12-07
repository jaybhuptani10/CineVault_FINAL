// api/tmdbApi.js
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { TMDB_API } from "../services/tmdb";

export const tmdbApi = createApi({
  reducerPath: "tmdbApi",
  baseQuery: fetchBaseQuery({
    baseUrl: `${TMDB_API}/`,
    prepareHeaders: (headers) => {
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
    getPopularMovies: builder.query({
      query: (page = 1) => `movie/popular?language=en-US&page=${page}`,
    }),
    getNowPlayingMovies: builder.query({
      query: (page = 1) => `movie/now_playing?language=en-US&page=${page}`,
    }),
    getUpcomingMovies: builder.query({
      query: (page = 1) => `movie/upcoming?language=en-US&page=${page}`,
    }),
    getTopRatedMovies: builder.query({
      query: (page = 1) => `movie/top_rated?language=en-US&page=${page}`,
    }),
    // Flexible list: pass any TMDB /discover/movie params (dates, language, sort, page)
    discoverMovies: builder.query({
      query: (params = {}) =>
        `discover/movie?${new URLSearchParams({
          language: "en-US",
          include_adult: "false",
          ...params,
        })}`,
    }),
    // Everything the movie page needs in one request
    getMovieFull: builder.query({
      query: (movieId) =>
        `movie/${movieId}?language=en-US&append_to_response=credits,videos,watch/providers,recommendations,similar,keywords,release_dates`,
    }),
    // ---- TV ----
    discoverTv: builder.query({
      query: (params = {}) =>
        `discover/tv?${new URLSearchParams({
          language: "en-US",
          include_adult: "false",
          ...params,
        })}`,
    }),
    getTvDetails: builder.query({
      query: (tvId) =>
        `tv/${tvId}?language=en-US&append_to_response=credits,videos,watch/providers,recommendations,content_ratings`,
    }),
    getTvSeason: builder.query({
      query: ({ tvId, season }) => `tv/${tvId}/season/${season}?language=en-US`,
    }),
    // ---- People & collections ----
    getPersonDetails: builder.query({
      query: (personId) =>
        `person/${personId}?language=en-US&append_to_response=combined_credits,external_ids`,
    }),
    getCollection: builder.query({
      query: (collectionId) => `collection/${collectionId}?language=en-US`,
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
  useGetPopularMoviesQuery,
  useGetNowPlayingMoviesQuery,
  useGetUpcomingMoviesQuery,
  useGetTopRatedMoviesQuery,
  useDiscoverMoviesQuery,
  useDiscoverTvQuery,
  useGetTvDetailsQuery,
  useGetMovieFullQuery,
  useGetTvSeasonQuery,
  useGetPersonDetailsQuery,
  useGetCollectionQuery,
} = tmdbApi;
