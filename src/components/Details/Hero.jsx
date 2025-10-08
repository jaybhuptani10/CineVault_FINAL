import React from "react";
import { useGetMovieDetailsQuery } from "../../store/MovieDetailSlice";
import Meter from "./Meter";
import {
  Star,
  Play,
  Calendar,
  Clock,
  Globe,
  Heart,
  Eye,
  Edit3,
  BookmarkPlus,
  X,
  ChevronRight,
  Users,
  Camera,
  Award,
} from "lucide-react";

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
}) => {
  const { data, isLoading, error } = useGetMovieDetailsQuery(278);
  console.log(data);
  return (
    <div className="relative min-h-screen flex items-center">
      {/* Background Image */}
      <div className="absolute inset-0">
        <img
          src={`https://image.tmdb.org/t/p/original${movieData.backdrop_path}`}
          alt={movieData.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-transparent"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/30"></div>
      </div>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-16">
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
          {/* Movie Poster */}
          <div className="flex-shrink-0 mx-auto lg:mx-0">
            <div className="relative group">
              <img
                src={`https://image.tmdb.org/t/p/w500${movieData.poster_path}`}
                alt={movieData.title}
                className="w-64 sm:w-80 lg:w-96 h-auto rounded-xl shadow-2xl transition-transform group-hover:scale-105"
              />
              <Meter ratingOptions={ratingOptions} />
              <div className="absolute inset-0 rounded-xl bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
            </div>
          </div>

          {/* Movie Info */}
          <div className="flex-1 text-center lg:text-left max-w-3xl mx-auto lg:mx-0">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-4 bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
              {movieData.title}
            </h1>
            <p className="text-lg sm:text-xl text-amber-400 mb-6 italic font-medium">
              {movieData.tagline}
            </p>

            {/* Rating & Info Bar */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 sm:gap-6 mb-6">
              <div className="flex items-center gap-2 bg-yellow-500/20 px-3 py-1 rounded-full backdrop-blur-sm">
                <Star className="w-5 h-5 text-yellow-400 fill-current" />
                <span className="text-xl font-bold">
                  {movieData.vote_average.toFixed(1)}
                </span>
                <span className="text-gray-300 text-sm">
                  ({movieData.vote_count.toLocaleString()})
                </span>
              </div>
              <div className="flex items-center gap-2 text-gray-300">
                <Calendar className="w-5 h-5" />
                <span className="font-medium">
                  {new Date(movieData.release_date).getFullYear()}
                </span>
              </div>
              <div className="flex items-center gap-2 text-gray-300">
                <Clock className="w-5 h-5" />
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
            <p className="text-base sm:text-lg leading-relaxed mb-8 text-gray-200 max-w-2xl">
              {movieData.overview}
            </p>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-8">
              <button
                onClick={() => setIsInWatchlist(!isInWatchlist)}
                className={`flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all duration-300 ${
                  isInWatchlist
                    ? "bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 shadow-lg shadow-red-500/25"
                    : "bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 shadow-lg shadow-blue-500/25"
                }`}
              >
                <BookmarkPlus className="w-5 h-5" />
                {isInWatchlist ? "Remove from Watchlist" : "Add to Watchlist"}
              </button>

              <button
                onClick={() => setIsWatched(!isWatched)}
                className={`flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all duration-300 ${
                  isWatched
                    ? "bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600 shadow-lg shadow-green-500/25"
                    : "bg-gradient-to-r from-gray-700 to-gray-600 hover:from-gray-600 hover:to-gray-500 shadow-lg"
                }`}
              >
                <Eye className="w-5 h-5" />
                {isWatched ? "Watched ✓" : "Mark as Watched"}
              </button>

              <button
                onClick={() => setShowReviewModal(true)}
                className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-700 hover:to-purple-600 rounded-lg font-semibold transition-all duration-300 shadow-lg shadow-purple-500/25"
              >
                <Edit3 className="w-5 h-5" />
                Write Review
              </button>
            </div>

            {/* Rating Section */}
            <div className="bg-black/40 backdrop-blur-sm rounded-xl p-6 border border-white/10">
              <h3 className="text-lg font-semibold mb-4 text-center lg:text-left">
                Rate this movie
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {ratingOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => handleRatingSelect(option.value)}
                    className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all duration-300 ${
                      userRating === option.value
                        ? `bg-gradient-to-r ${option.color} border-white shadow-lg`
                        : "bg-white/5 border-white/20 hover:border-white/40 hover:bg-white/10"
                    }`}
                  >
                    <span className="text-2xl">{option.emoji}</span>
                    <div className="text-left">
                      <span className="font-semibold block">
                        {option.label}
                      </span>
                      <span className="text-xs text-gray-400">
                        {option.description}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
