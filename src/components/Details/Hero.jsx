import React, { useEffect, useState } from "react";
import { Star, Calendar, Clock, Eye, Edit3, BookmarkPlus } from "lucide-react";
import {
  addToWatchlist,
  markAsWatched,
  rateMovie,
  removeMovie,
  getUserMovies,
} from "../../services/movieService";
import { toast } from "react-toastify";
import Interests from "./Interests";

const Hero = ({
  movieData,
  formatRuntime,
  isInWatchlist,
  isWatched,
  setIsInWatchlist,
  setIsWatched,
  setShowReviewModal,
  ratingOptions,
  userRating,
  keywords,
  setUserRating,
  existingUserReview,
  setExistingUserReview,
  director,
}) => {
  const [loading, setLoading] = useState(false);
  const [userReview, setUserReview] = useState(null);

  // 🟢 Fetch movie state from backend on mount
  useEffect(() => {
    const fetchUserMovie = async () => {
      try {
        const userMovies = await getUserMovies();
        const current = userMovies.find(
          (m) => m.movieId === String(movieData.id)
        );

        if (!current) {
          setIsInWatchlist(false);
          setIsWatched(false);
          setUserRating(null);
          setExistingUserReview(null);
          return;
        }

        setIsInWatchlist(current.status === "watchlist");
        setIsWatched(current.status === "watched");
        current.rating && setUserRating(current.rating);

        if (current.review) {
          setExistingUserReview({
            snippet: current.review,
            rating: current.rating,
            timestamp: current.reviewAt || current.watchedAt,
          });
        }
      } catch (err) {
        console.error("❌ Error fetching user movie:", err);
      }
    };

    fetchUserMovie();
  }, [movieData.id]);

  // Movie payload for API calls
  const moviePayload = {
    movieId: String(movieData.id),
    title: movieData.title,
    poster: `https://image.tmdb.org/t/p/w500${movieData.poster_path}`,
    genres: movieData.genres?.map((g) => g.name) || [],
    runtime: movieData.runtime,
    releaseYear: movieData.release_date
      ? new Date(movieData.release_date).getFullYear()
      : null,
    language: movieData.original_language,
    popularity: movieData.popularity,
    voteAverage: movieData.vote_average,
    keywords: keywords.keywords?.map((k) => k.name) || [],
  };

  // 🟦 Handle Watchlist Toggle
  const handleWatchlistToggle = async () => {
    try {
      setLoading(true);
      if (isInWatchlist) {
        await removeMovie(movieData.id);
        setIsInWatchlist(false);
        toast.info("Removed from Watchlist ❌");
      } else {
        await addToWatchlist(moviePayload);
        setIsInWatchlist(true);
        setIsWatched(false);
        toast.success("Added to Watchlist ✅");
      }
    } catch (err) {
      toast.error("Error updating watchlist");
    } finally {
      setLoading(false);
    }
  };

  // 🟢 Handle Watched Toggle
  const handleWatchedToggle = async () => {
    try {
      setLoading(true);
      if (isWatched) {
        await removeMovie(movieData.id);
        setIsWatched(false);
        toast.info("Removed from Watched ❌");
      } else {
        await markAsWatched(moviePayload);
        setIsWatched(true);
        setIsInWatchlist(false);
        toast.success("Marked as Watched 🎬");
      }
    } catch (err) {
      toast.error("Error updating watched list");
    } finally {
      setLoading(false);
    }
  };

  // ⭐ Handle Rating Selection
  const handleRatingSelect = async (ratingValue) => {
    try {
      setLoading(true);
      await rateMovie(movieData.id, ratingValue);
      setUserRating(ratingValue);
      setIsWatched(true);
      setIsInWatchlist(false);
      toast.success(`Rated ${ratingValue} ⭐`);
    } catch (err) {
      toast.error("Failed to rate movie");
    } finally {
      setLoading(false);
    }
  };

  // 💜 Handle Review Modal Open
  const handleReviewModalOpen = () => {
    setShowReviewModal(true);
  };

  // 📝 Handle Edit Review
  const handleEditReview = () => {
    setShowReviewModal(true);
  };

  return (
    <>
      {/* Hero Section */}
      <div className="relative min-h-[75vh] flex items-end bg-black">
        {/* Background Image */}
        <div className="absolute inset-0">
          <img
            src={`https://image.tmdb.org/t/p/original${movieData.backdrop_path}`}
            alt={movieData.title}
            className="w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-transparent to-transparent"></div>
        </div>

        {/* Content */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-12 pb-12">
          <div className="flex flex-col lg:flex-row gap-8 items-end">
            {/* Movie Poster */}
            <div className="flex-shrink-0">
              <img
                src={`https://image.tmdb.org/t/p/w500${movieData.poster_path}`}
                alt={movieData.title}
                className="w-56 lg:w-72 h-auto rounded-xl shadow-2xl"
              />
            </div>

            {/* Movie Info */}
            <div className="flex-1 space-y-4 pb-4">
              {/* Movie Type, Year, Runtime */}
              <div className="flex items-center gap-2 text-sm text-gray-300">
                <span>Movie</span>
                <span>•</span>
                <span>{new Date(movieData.release_date).getFullYear()}</span>
                <span>•</span>
                <span>{formatRuntime(movieData.runtime)}</span>
              </div>

              {/* Title */}
              <h1 className="text-4xl lg:text-5xl font-bold text-white leading-tight">
                {movieData.title}
              </h1>

              {/* Info Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-3 text-sm pt-2">
                <div>
                  <p className="text-gray-400 mb-1">Directed By</p>
                  <p className="text-white font-medium">
                    {director?.name || "Unknown"}
                  </p>
                </div>
                <div>
                  <p className="text-gray-400 mb-1">Country</p>
                  <p className="text-white font-medium">
                    {movieData.production_countries?.[0]?.name || "USA"}
                  </p>
                </div>
                <div>
                  <p className="text-gray-400 mb-1">Language</p>
                  <p className="text-white font-medium">
                    {movieData.spoken_languages?.[0]?.english_name ||
                      movieData.original_language?.toUpperCase()}
                  </p>
                </div>
                <div>
                  <p className="text-gray-400 mb-1">Age Rating</p>
                  <p className="text-white font-medium">
                    {movieData.adult ? "18+" : "16+"}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                {/* Mark as Watched */}
                <button
                  onClick={handleWatchedToggle}
                  disabled={loading}
                  className={`flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl font-semibold transition-all duration-300 ${
                    isWatched
                      ? "bg-purple-600 hover:bg-purple-700 text-white"
                      : "bg-purple-600 hover:bg-purple-700 text-white"
                  }`}
                >
                  <Eye className="w-5 h-5" />
                  {isWatched ? "Watched ✓" : "Mark as Watched"}
                </button>

                {/* Add to Collection */}
                <button
                  onClick={handleWatchlistToggle}
                  disabled={loading}
                  className="flex items-center justify-center gap-2 px-8 py-3.5 bg-gray-800/90 hover:bg-gray-700/90 rounded-xl font-semibold transition-all duration-300 text-white backdrop-blur-sm"
                >
                  <BookmarkPlus className="w-5 h-5" />
                  Add to Collection
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Overview Section */}
      <div className="bg-black py-8">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <h2 className="text-2xl font-bold text-white mb-4">Overview</h2>
          <p className="text-gray-300 text-lg leading-relaxed max-w-5xl">
            {movieData.overview}
          </p>
        </div>
      </div>
    </>
  );
};

export default Hero;
