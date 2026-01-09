import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Star,
  Calendar,
  Clock,
  Eye,
  Edit3,
  BookmarkPlus,
  Cast,
  List,
} from "lucide-react";
import {
  addToWatchlist,
  markAsWatched,
  rateMovie,
  removeMovie,
  getUserMovies,
} from "../../services/movieService";
import { toast } from "react-toastify";
import Interests from "./Interests";
import SaveToListModal from "../component/SaveToListModal";
import { fetchUserLists } from "../../store/listsSlice";

const Hero = ({
  movieData,
  formatRuntime,
  isInWatchlist,
  isWatched,
  setIsInWatchlist,
  setIsWatched,
  setShowReviewModal,
  keywords,
  setUserRating,
  setExistingUserReview,
  director,
  cast,
}) => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [loading, setLoading] = useState(false);

  const [showSaveToListModal, setShowSaveToListModal] = useState(false);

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

    // Pre-load lists for faster modal opening
    if (user) {
      const userId = user._id || user.userId;
      if (userId) {
        dispatch(fetchUserLists(userId));
      }
    }
  }, [movieData.id, user, dispatch]);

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
    director: director?.name || "Unknown",
    actors: cast.slice(0, 3).map((actor) => actor.name) || [],
  };

  // 🟦 Handle Watchlist Toggle (Now handled via Save to List modal)
  /* const handleWatchlistToggle = async () => {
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
  }; */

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
      <div className="relative min-h-screen sm:min-h-[75vh] flex items-end bg-black">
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
        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 pb-8 sm:pb-12">
          <div className="flex flex-col gap-6 sm:gap-8 items-end sm:flex-row">
            {/* Movie Poster */}
            <div className="flex-shrink-0 w-40 sm:w-56 lg:w-72 mx-auto sm:mx-0">
              <img
                src={`https://image.tmdb.org/t/p/w500${movieData.poster_path}`}
                alt={movieData.title}
                className="w-full h-auto rounded-xl shadow-2xl"
              />
            </div>

            {/* Movie Info */}
            <div className="flex-1 space-y-3 sm:space-y-4 pb-0 sm:pb-4 w-full sm:w-auto">
              {/* Movie Type, Year, Runtime */}
              <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-300 justify-center sm:justify-start">
                <span>Movie</span>
                <span>•</span>
                <span>{new Date(movieData.release_date).getFullYear()}</span>
                <span>•</span>
                <span>{formatRuntime(movieData.runtime)}</span>
              </div>

              {/* Title */}
              <h1 className="text-2xl sm:text-3xl lg:text-5xl font-bold text-white leading-tight text-center sm:text-left">
                {movieData.title}
              </h1>

              {/* Info Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-x-8 sm:gap-y-3 text-xs sm:text-sm pt-2">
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
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-4 w-full sm:w-auto">
                {/* Mark as Watched */}
                <button
                  onClick={handleWatchedToggle}
                  disabled={loading}
                  className={`group relative flex items-center justify-center gap-3 px-8 py-3.5 rounded-lg font-semibold transition-all duration-300 text-sm overflow-hidden ${
                    isWatched
                      ? "bg-white/10 hover:bg-white/15 text-white border border-white/20 hover:border-white/30 backdrop-blur-md"
                      : "bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white border border-white/10 hover:border-white/20 backdrop-blur-md"
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  <Eye
                    className={`w-4 h-4 relative z-10 transition-all duration-300 ${
                      isWatched
                        ? "text-emerald-400"
                        : "text-gray-400 group-hover:text-white"
                    }`}
                  />
                  <span className="relative z-10">
                    {isWatched ? "Watched" : "Mark as Watched"}
                  </span>
                  {isWatched && (
                    <span className="text-emerald-400 text-xs">✓</span>
                  )}
                </button>

                {/* Save to List */}
                <button
                  onClick={() => setShowSaveToListModal(true)}
                  className="group relative flex items-center justify-center gap-3 px-8 py-3.5 rounded-lg font-semibold transition-all duration-300 text-sm overflow-hidden bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white border border-white/10 hover:border-white/20 backdrop-blur-md"
                >
                  <List className="w-4 h-4 relative z-10 transition-all duration-300 text-gray-400 group-hover:text-white" />
                  <span className="relative z-10">Save to List</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Overview Section */}
      <div className="bg-black py-6 sm:py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
          <h2 className="text-xl sm:text-2xl font-bold text-white mb-3 sm:mb-4">
            Overview
          </h2>
          <p className="text-gray-300 text-sm sm:text-base leading-relaxed max-w-5xl">
            {movieData.overview}
          </p>
        </div>
      </div>

      {/* Save to List Modal */}
      <SaveToListModal
        isOpen={showSaveToListModal}
        onClose={() => setShowSaveToListModal(false)}
        movie={movieData}
      />
    </>
  );
};

export default Hero;
