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
    <div className="relative min-h-[85vh] flex items-center">
      {/* Background Image */}
      <div className="absolute inset-0">
        <img
          src={`https://image.tmdb.org/t/p/original${movieData.backdrop_path}`}
          alt={movieData.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-transparent"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/30"></div>
      </div>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-12">
        {/* <Interests id={movieData.id} /> */}
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-10 items-start">
          {/* Movie Poster */}
          <div className="flex-shrink-0 mx-auto lg:mx-0">
            <div className="relative group">
              <img
                src={`https://image.tmdb.org/t/p/w500${movieData.poster_path}`}
                alt={movieData.title}
                className="w-56 sm:w-64 lg:w-80 h-auto rounded-xl shadow-2xl transition-transform group-hover:scale-105"
              />
              <div className="absolute inset-0 rounded-xl bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
            </div>
          </div>

          {/* Movie Info */}
          <div className="flex-1 text-center lg:text-left max-w-3xl mx-auto lg:mx-0">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-3 bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent leading-tight">
              {movieData.title}
            </h1>
            <p className="text-base sm:text-lg text-amber-400 mb-4 italic font-medium">
              {movieData.tagline}
            </p>

            {/* Rating & Info Bar */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 sm:gap-4 mb-4">
              <div className="flex items-center gap-2 bg-yellow-500/20 px-3 py-1 rounded-full backdrop-blur-sm">
                <Star className="w-4 h-4 text-yellow-400 fill-current" />
                <span className="text-lg font-bold">
                  {movieData.vote_average.toFixed(1)}
                </span>
                <span className="text-gray-300 text-xs">
                  ({movieData.vote_count.toLocaleString()})
                </span>
              </div>
              <div className="flex items-center gap-2 text-gray-300 text-sm">
                <Calendar className="w-4 h-4" />
                <span className="font-medium">
                  {new Date(movieData.release_date).getFullYear()}
                </span>
              </div>
              <div className="flex items-center gap-2 text-gray-300 text-sm">
                <Clock className="w-4 h-4" />
                <span className="font-medium">
                  {formatRuntime(movieData.runtime)}
                </span>
              </div>
            </div>

            {/* Genres */}
            <div className="flex flex-wrap gap-2 justify-center lg:justify-start mb-6">
              {movieData.genres.map((genre) => (
                <span
                  key={genre.id}
                  className="px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-sm font-medium border border-white/20 hover:bg-white/20 transition-colors"
                >
                  {genre.name}
                </span>
              ))}
            </div>

            {/* Overview */}
            <p className="text-base sm:text-lg leading-relaxed mb-6 text-gray-200 max-w-2xl">
              {movieData.overview}
            </p>

            {/* Action Buttons */}
            <div className="flex flex-wrap justify-center lg:justify-start gap-4 mb-0">
              {/* 🟦 Add to Watchlist */}
              <button
                onClick={handleWatchlistToggle}
                disabled={loading}
                className={`flex items-center justify-center gap-2 px-7 py-3 rounded-xl font-semibold transition-all duration-300 min-w-[200px] text-sm sm:text-base ${
                  isInWatchlist
                    ? "bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 shadow-md shadow-red-500/25"
                    : "bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 shadow-md shadow-blue-500/25"
                }`}
              >
                <BookmarkPlus className="w-5 h-5" />
                {isInWatchlist ? "Remove from Watchlist" : "Add to Watchlist"}
              </button>

              {/* 🟢 Add to Watched */}
              <button
                onClick={handleWatchedToggle}
                disabled={loading}
                className={`flex items-center justify-center gap-2 px-7 py-3 rounded-xl font-semibold transition-all duration-300 min-w-[200px] text-sm sm:text-base ${
                  isWatched
                    ? "bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600 shadow-md shadow-green-500/25"
                    : "bg-gradient-to-r from-gray-700 to-gray-600 hover:from-gray-600 hover:to-gray-500 shadow-md"
                }`}
              >
                <Eye className="w-5 h-5" />
                {isWatched ? "Watched ✓" : "Add to Watched Movies"}
              </button>

              {/* 💜 Review It */}
              <button
                onClick={handleReviewModalOpen}
                className="flex items-center justify-center gap-2 px-7 py-3 bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-700 hover:to-purple-600 rounded-xl font-semibold transition-all duration-300 shadow-md shadow-purple-500/25 min-w-[200px] text-sm sm:text-base"
              >
                <Edit3 className="w-5 h-5" />
                {userReview ? "View Your Review" : "Review It"}
              </button>
            </div>

            {/* Rating Section — only visible if watched */}
            {isWatched && (
              <div className="bg-black/40 backdrop-blur-sm rounded-xl p-5 border border-white/10 mt-6">
                {userReview ? (
                  <>
                    <h3 className="text-base font-semibold mb-3 text-center lg:text-left">
                      Your Review
                    </h3>
                    <div className="bg-white/5 rounded-lg p-4 border border-white/10 mb-4">
                      <div className="flex items-center gap-2 mb-2">
                        {userReview.rating && (
                          <div className="flex items-center gap-1">
                            {Array.from({ length: userReview.rating }).map(
                              (_, i) => (
                                <Star
                                  key={i}
                                  size={16}
                                  className="text-yellow-400 fill-current"
                                />
                              )
                            )}
                          </div>
                        )}
                      </div>
                      <p className="text-gray-200 text-sm leading-relaxed">
                        {userReview.snippet}
                      </p>
                      {userReview.timestamp && (
                        <p className="text-gray-400 text-xs mt-2">
                          {new Date(userReview.timestamp).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={handleEditReview}
                      className="w-full px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm font-medium transition-all duration-300"
                    >
                      Edit Review
                    </button>
                  </>
                ) : (
                  <>
                    <h3 className="text-base font-semibold mb-3 text-center lg:text-left">
                      Rate this movie
                    </h3>
                    <div className="grid grid-cols-2 gap-2.5">
                      {ratingOptions.map((option) => (
                        <button
                          key={option.value}
                          onClick={() => handleRatingSelect(option.value)}
                          className={`flex items-center gap-2.5 p-3 rounded-xl border-2 transition-all duration-300 ${
                            userRating === option.value
                              ? `bg-gradient-to-r ${option.color} border-white shadow-lg`
                              : "bg-white/5 border-white/20 hover:border-white/40 hover:bg-white/10"
                          }`}
                        >
                          <span className="text-xl">{option.emoji}</span>
                          <div className="text-left">
                            <span className="font-semibold block text-sm">
                              {option.label}
                            </span>
                            <span className="text-xs text-gray-400">
                              {option.description}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
