import React, { useState } from "react";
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
import Hero from "./Hero";
import { toast } from "react-toastify";
import { useParams } from "react-router-dom";
import {
  useGetMovieDetailsQuery,
  useGetMovieCreditsQuery,
  useGetMovieKeywordsQuery,
  useGetMovieRecommendationsQuery,
  useGetMovieWatchProvidersQuery,
} from "../../store/MovieDetailSlice";
import Slider from "../component/Slider";
import { submitReview, rateMovie } from "../../services/movieService";
import MovieDetailsSkeleton from "./MovieDetailsSkeleton";
import UserReviewsComponent from "./UserReviewsComponent";

const MovieDetails = () => {
  const { id } = useParams();
  const { data: movieData, isLoading: isLoadingMovie } =
    useGetMovieDetailsQuery(id);
  const { data: credits, isLoading: isLoadingCredits } =
    useGetMovieCreditsQuery(id);
  const { data: keywords, isLoading: isLoadingKeywords } =
    useGetMovieKeywordsQuery(id);
  const { data: recommendations, isLoading: isLoadingRecommendations } =
    useGetMovieRecommendationsQuery(id);
  const { data: watchProviders, isLoading: isLoadingProviders } =
    useGetMovieWatchProvidersQuery(id);
  const [isInWatchlist, setIsInWatchlist] = useState(false);
  const [isWatched, setIsWatched] = useState(false);
  const [userRating, setUserRating] = useState("");
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [userReview, setUserReview] = useState("");

  const [isEditingReview, setIsEditingReview] = useState(false);

  const ratingOptions = [
    {
      value: "perfection",
      label: "Perfection",
      color: "from-green-600 to-green-400",
      textColor: "text-green-400",
      emoji: "🎯",
      description: "A masterpiece",
      percentage: 5,
    },
    {
      value: "go-for-it",
      label: "Go for it",
      color: "from-blue-600 to-blue-400",
      textColor: "text-blue-400",
      emoji: "👍",
      description: "Highly recommended",
      percentage: 76,
    },
    {
      value: "time-pass",
      label: "Time pass",
      color: "from-yellow-600 to-yellow-400",
      textColor: "text-yellow-400",
      emoji: "⏰",
      description: "Decent entertainment",
      percentage: 17,
    },
    {
      value: "skip",
      label: "Skip",
      color: "from-red-600 to-red-400",
      textColor: "text-red-400",
      emoji: "❌",
      description: "Not worth it",
      percentage: 2,
    },
  ];

  const [refreshReviews, setRefreshReviews] = useState(0);

  const handleReviewSubmit = async () => {
    if (!userReview.trim()) return;
    try {
      console.log("clicking");
      const ratingToSubmit = userRating || null;

      await submitReview(movieData.id, userReview, ratingToSubmit);

      setShowReviewModal(false);
      setIsEditingReview(false);
      setUserReview("");
      setRefreshReviews((prev) => prev + 1);
    } catch (error) {
      console.error(error);
      alert("Error submitting review");
    }
  };

  const handleEditReview = (review, rating) => {
    setUserReview(review);
    setUserRating(rating);
    setIsEditingReview(true);
    setShowReviewModal(true);
  };

  const formatRuntime = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  if (
    isLoadingMovie ||
    isLoadingCredits ||
    isLoadingKeywords ||
    isLoadingRecommendations ||
    isLoadingProviders
  ) {
    return <MovieDetailsSkeleton />;
  }

  const { cast = [], crew = [] } = credits || {};
  const director = crew.find((person) => person.job === "Director");
  const recommendedMovies = recommendations?.results || [];
  const WatchProvidersIn = watchProviders?.results?.IN || {};

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Hero Section */}
      <Hero
        cast={cast}
        director={director}
        keywords={keywords}
        movieData={movieData}
        formatRuntime={formatRuntime}
        isInWatchlist={isInWatchlist}
        isWatched={isWatched}
        setIsInWatchlist={setIsInWatchlist}
        setIsWatched={setIsWatched}
        setShowReviewModal={setShowReviewModal}
        ratingOptions={ratingOptions}
        userRating={userRating}
        setUserRating={setUserRating}
        id={id}
      />

      {/* Main Content */}
      <div className="bg-black">
        {/* Genres Section - Right after Overview */}
        <section className="pt-6 pb-12">
          <div className="max-w-7xl mx-auto px-6 lg:px-12">
            <div className="flex flex-wrap gap-3">
              {movieData.genres.map((genre) => (
                <span
                  key={genre.id}
                  className="px-5 py-2.5 bg-gray-900/80 backdrop-blur-sm rounded-lg text-sm font-medium text-gray-200 border border-gray-800"
                >
                  {genre.name}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Rating Section */}
        <section className="mb-12">
          <div className="max-w-7xl mx-auto px-6 lg:px-12">
            <h3 className="text-2xl font-bold text-white mb-6">
              {userRating ? "Your Rating" : "Rate this movie"}
            </h3>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 max-w-4xl">
              {ratingOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={async () => {
                    try {
                      await rateMovie(movieData.id, option.value);
                      setUserRating(option.value);
                      setRefreshReviews((prev) => prev + 1);
                      setIsWatched(true);
                      setIsInWatchlist(false);
                      toast.success(`Rated ${option.label} ⭐`);
                    } catch {
                      toast.error("Failed to rate movie");
                    }
                  }}
                  className={`flex flex-col items-center justify-center p-6 rounded-xl border-2 transition-all duration-300 ${
                    userRating === option.value
                      ? `bg-gradient-to-br ${option.color} border-white shadow-lg scale-105`
                      : "bg-gray-900/50 border-gray-800 hover:border-gray-700 hover:bg-gray-800/80"
                  }`}
                >
                  <span className="text-4xl mb-3">{option.emoji}</span>
                  <span className="font-semibold text-white text-base mb-1">
                    {option.label}
                  </span>
                  <span className="text-xs text-gray-400 text-center">
                    {option.description}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Movie Details - Top Section */}
        <section className="py-16 border-t border-gray-900">
          <div className="max-w-7xl mx-auto px-6 lg:px-12">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left Side - Financial Info */}
              <div className="space-y-6">
                <div className="relative overflow-hidden rounded-3xl p-8 bg-gradient-to-br from-emerald-500/10 via-emerald-600/5 to-transparent border border-emerald-500/20">
                  <div className="absolute top-0 right-0 w-40 h-40 bg-emerald-500/10 rounded-full blur-3xl"></div>
                  <h3 className="text-sm uppercase tracking-wider text-emerald-400 mb-3 font-semibold">
                    Budget
                  </h3>
                  <p className="text-4xl font-bold text-white relative z-10">
                    {formatCurrency(movieData.budget)}
                  </p>
                </div>
                <div className="relative overflow-hidden rounded-3xl p-8 bg-gradient-to-br from-blue-500/10 via-blue-600/5 to-transparent border border-blue-500/20">
                  <div className="absolute top-0 right-0 w-40 h-40 bg-blue-500/10 rounded-full blur-3xl"></div>
                  <h3 className="text-sm uppercase tracking-wider text-blue-400 mb-3 font-semibold">
                    Revenue
                  </h3>
                  <p className="text-4xl font-bold text-white relative z-10">
                    {formatCurrency(movieData.revenue)}
                  </p>
                </div>
              </div>

              {/* Right Side - Date & Runtime */}
              <div className="space-y-6">
                <div className="relative overflow-hidden rounded-3xl p-8 bg-gradient-to-br from-purple-500/10 via-purple-600/5 to-transparent border border-purple-500/20">
                  <div className="absolute top-0 right-0 w-40 h-40 bg-purple-500/10 rounded-full blur-3xl"></div>
                  <h3 className="text-sm uppercase tracking-wider text-purple-400 mb-3 font-semibold">
                    Release Date
                  </h3>
                  <p className="text-3xl font-bold text-white relative z-10">
                    {new Date(movieData.release_date).toLocaleDateString(
                      "en-US",
                      {
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                      },
                    )}
                  </p>
                </div>
                <div className="relative overflow-hidden rounded-3xl p-8 bg-gradient-to-br from-amber-500/10 via-amber-600/5 to-transparent border border-amber-500/20">
                  <div className="absolute top-0 right-0 w-40 h-40 bg-amber-500/10 rounded-full blur-3xl"></div>
                  <h3 className="text-sm uppercase tracking-wider text-amber-400 mb-3 font-semibold">
                    Runtime
                  </h3>
                  <p className="text-3xl font-bold text-white relative z-10">
                    {formatRuntime(movieData.runtime)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
        {/* Production Section */}
        <section className="py-16 border-t border-gray-900">
          <div className="max-w-7xl mx-auto px-6 lg:px-12">
            {movieData.production_companies.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-white mb-6">
                  Production
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {movieData.production_companies.map((company) => (
                    <div
                      key={company.id}
                      className="flex items-center gap-3 p-4 bg-gray-900/50 rounded-xl border border-gray-800 hover:border-gray-700 transition-all"
                    >
                      {company.logo_path ? (
                        <img
                          src={`https://image.tmdb.org/t/p/w92${company.logo_path}`}
                          alt={company.name}
                          className="w-10 h-10 object-contain"
                        />
                      ) : (
                        <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg flex items-center justify-center flex-shrink-0">
                          <span className="text-xs font-bold">
                            {company.name.charAt(0)}
                          </span>
                        </div>
                      )}
                      <span className="text-gray-300 text-sm font-medium flex-1">
                        {company.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
        {/* Cast & Director Section */}
        <section className="py-16 border-t border-gray-900">
          <div className="max-w-7xl mx-auto px-6 lg:px-12">
            {/* Director */}
            {director && (
              <div className="mb-16">
                <h2 className="text-2xl font-bold text-white mb-8">Director</h2>
                <div className="flex items-center gap-6 p-6 bg-gradient-to-r from-gray-900/80 to-gray-900/40 rounded-2xl border border-gray-800 max-w-md">
                  <div className="relative">
                    <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full blur opacity-30"></div>
                    <img
                      src={`https://image.tmdb.org/t/p/w185${director.profile_path}`}
                      alt={director.name}
                      className="relative w-20 h-20 rounded-full object-cover border-2 border-gray-800"
                    />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white mb-1">
                      {director.name}
                    </h3>
                    <p className="text-gray-400 text-sm">Director</p>
                  </div>
                </div>
              </div>
            )}

            {/* Cast */}
            <div>
              <h2 className="text-2xl font-bold text-white mb-8">Cast</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
                {cast.slice(0, 5).map((person) => (
                  <div key={person.id} className="group">
                    <div className="relative overflow-hidden rounded-2xl mb-4 aspect-[3/4]">
                      <img
                        src={`https://image.tmdb.org/t/p/w185${person.profile_path}`}
                        alt={person.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <div className="absolute bottom-0 left-0 right-0 p-4">
                          <p className="text-xs text-gray-300 leading-relaxed">
                            {person.character}
                          </p>
                        </div>
                      </div>
                    </div>
                    <h3 className="font-semibold text-white text-sm">
                      {person.name}
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                      {person.character}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
        {/* Where to Watch Section */}
        {(WatchProvidersIn.flatrate ||
          WatchProvidersIn.rent ||
          WatchProvidersIn.buy) && (
          <section className="py-16 border-t border-gray-900">
            <div className="max-w-7xl mx-auto px-6 lg:px-12">
              <h2 className="text-2xl font-bold text-white mb-8 flex items-center gap-3">
                <Play className="w-7 h-7 text-purple-400" />
                Where to Watch
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {WatchProvidersIn.flatrate && (
                  <div className="relative overflow-hidden rounded-3xl p-6 bg-gradient-to-br from-emerald-500/10 via-emerald-600/5 to-transparent border border-emerald-500/20">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl"></div>
                    <h4 className="text-lg font-bold mb-5 text-emerald-400 flex items-center gap-2 relative z-10">
                      <span className="text-2xl">🎬</span> Stream
                    </h4>
                    <div className="space-y-3 relative z-10">
                      {WatchProvidersIn.flatrate.map((provider) => (
                        <div
                          key={provider.provider_id}
                          className="flex items-center gap-3 p-3 bg-black/20 backdrop-blur-sm rounded-xl hover:bg-black/40 transition-all cursor-pointer border border-emerald-500/10"
                        >
                          <img
                            src={`https://image.tmdb.org/t/p/w92${provider.logo_path}`}
                            alt={provider.provider_name}
                            className="w-10 h-10 rounded-lg"
                          />
                          <span className="font-medium text-white text-sm">
                            {provider.provider_name}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {WatchProvidersIn.rent && (
                  <div className="relative overflow-hidden rounded-3xl p-6 bg-gradient-to-br from-amber-500/10 via-amber-600/5 to-transparent border border-amber-500/20">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl"></div>
                    <h4 className="text-lg font-bold mb-5 text-amber-400 flex items-center gap-2 relative z-10">
                      <span className="text-2xl">💰</span> Rent
                    </h4>
                    <div className="space-y-3 relative z-10">
                      {WatchProvidersIn.rent.map((provider) => (
                        <div
                          key={provider.provider_id}
                          className="flex items-center gap-3 p-3 bg-black/20 backdrop-blur-sm rounded-xl hover:bg-black/40 transition-all cursor-pointer border border-amber-500/10"
                        >
                          <img
                            src={`https://image.tmdb.org/t/p/w92${provider.logo_path}`}
                            alt={provider.provider_name}
                            className="w-10 h-10 rounded-lg"
                          />
                          <span className="font-medium text-white text-sm">
                            {provider.provider_name}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {WatchProvidersIn.buy && (
                  <div className="relative overflow-hidden rounded-3xl p-6 bg-gradient-to-br from-blue-500/10 via-blue-600/5 to-transparent border border-blue-500/20">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl"></div>
                    <h4 className="text-lg font-bold mb-5 text-blue-400 flex items-center gap-2 relative z-10">
                      <span className="text-2xl">🛒</span> Buy
                    </h4>
                    <div className="space-y-3 relative z-10">
                      {WatchProvidersIn.buy.map((provider) => (
                        <div
                          key={provider.provider_id}
                          className="flex items-center gap-3 p-3 bg-black/20 backdrop-blur-sm rounded-xl hover:bg-black/40 transition-all cursor-pointer border border-blue-500/10"
                        >
                          <img
                            src={`https://image.tmdb.org/t/p/w92${provider.logo_path}`}
                            alt={provider.provider_name}
                            className="w-10 h-10 rounded-lg"
                          />
                          <span className="font-medium text-white text-sm">
                            {provider.provider_name}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}
        {/* Recommendations Section */}
        {recommendedMovies.length > 0 && (
          <section className="py-16 border-t border-gray-900">
            <div className="max-w-7xl mx-auto px-6 lg:px-12">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold text-white">
                  You Might Also Like
                </h2>
                <span className="text-xs uppercase tracking-wider text-gray-500 bg-gray-900/50 px-4 py-2 rounded-full border border-gray-800">
                  {recommendedMovies.length} Movies
                </span>
              </div>
              <Slider movies={recommendedMovies} />
            </div>
          </section>
        )}
        {/* User Reviews Section */}
        <section className="py-16 border-t border-gray-900">
          <div className="max-w-7xl mx-auto px-6 lg:px-12">
            <div className="flex items-center justify-between mb-10">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-red-600 to-orange-600 rounded-2xl blur-xl opacity-50"></div>
                  <div className="relative bg-gradient-to-r from-red-600 to-orange-600 p-3 rounded-2xl">
                    <Edit3 className="w-6 h-6 text-white" />
                  </div>
                </div>
                <div>
                  <h2 className="text-3xl font-bold bg-gradient-to-r from-white via-red-200 to-orange-200 bg-clip-text text-transparent">
                    Community Reviews
                  </h2>
                  <p className="text-gray-400 text-sm mt-1">
                    What our users are saying
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowReviewModal(true)}
                className="group relative px-6 py-3 bg-gradient-to-r from-red-600 to-orange-600 rounded-xl font-semibold transition-all duration-300 hover:shadow-lg hover:shadow-red-500/50 hover:scale-105 overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-orange-600 to-red-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <span className="relative flex items-center gap-2">
                  <Edit3 className="w-4 h-4" />
                  Write Review
                </span>
              </button>
            </div>

            <UserReviewsComponent
              movieId={id}
              refreshTrigger={refreshReviews}
              onEdit={handleEditReview}
            />
          </div>
        </section>
      </div>

      {/* Review Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-gradient-to-br from-gray-900 to-black border border-white/20 rounded-2xl p-6 w-full max-w-2xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">
                {isEditingReview ? "Edit Review" : "Write a Review"}
              </h2>
              <button
                onClick={() => {
                  setShowReviewModal(false);
                  setIsEditingReview(false);
                }}
                className="p-2 hover:bg-white/10 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Rating Selection */}
            <div className="mb-6">
              <label className="block font-semibold mb-4 text-white">
                Rate this movie
              </label>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {ratingOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setUserRating(option.value)}
                    className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all duration-300 ${
                      userRating === option.value
                        ? `bg-gradient-to-br ${option.color} border-white shadow-lg scale-105`
                        : "bg-white/5 border-white/10 hover:border-white/30 hover:bg-white/10"
                    }`}
                  >
                    <span className="text-3xl mb-2">{option.emoji}</span>
                    <span
                      className={`font-semibold text-sm ${
                        userRating === option.value
                          ? "text-white"
                          : "text-gray-300"
                      }`}
                    >
                      {option.label}
                    </span>
                  </button>
                ))}
              </div>
              {!userRating && (
                <p className="text-yellow-400 text-sm mt-2">
                  ⚠️ Please select a rating before submitting
                </p>
              )}
            </div>

            {/* Review Text */}
            <div className="mb-6">
              <label className="block font-semibold mb-3 text-white">
                Your Review
              </label>
              <textarea
                value={userReview}
                onChange={(e) => setUserReview(e.target.value)}
                placeholder="Share your thoughts about this movie..."
                className="w-full h-32 bg-white/5 border border-white/20 rounded-lg p-4 text-white placeholder-gray-400 focus:border-purple-500 focus:outline-none resize-none"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleReviewSubmit}
                disabled={!userReview.trim() || !userRating}
                className="flex-1 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed px-6 py-3 rounded-lg font-semibold transition-all"
              >
                {isEditingReview ? "Update Review" : "Submit Review"}
              </button>
              <button
                onClick={() => {
                  setShowReviewModal(false);
                  setIsEditingReview(false);
                  setUserReview("");
                  setUserRating("");
                }}
                className="px-6 py-3 bg-white/10 hover:bg-white/20 rounded-lg font-semibold transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MovieDetails;
