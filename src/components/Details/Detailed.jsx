import React, { useEffect, useState } from "react";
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
import { useParams } from "react-router-dom";
import axios from "axios";
import {
  useGetMovieDetailsQuery,
  useGetMovieCreditsQuery,
  useGetMovieKeywordsQuery,
  useGetMovieRecommendationsQuery,
  useGetMovieReviewsQuery,
  useGetMovieWatchProvidersQuery,
} from "../../store/MovieDetailSlice";
import Slider from "../component/Slider";
import { submitReview } from "../../services/movieService";
import MovieDetailsSkeleton from "./MovieDetailsSkeleton";

const MovieDetails = () => {
  const { id } = useParams(); // Get movie ID from URL
  const { data: movieData, isLoading: isLoadingMovie } =
    useGetMovieDetailsQuery(id);
  const { data: credits, isLoading: isLoadingCredits } =
    useGetMovieCreditsQuery(id);
  const { data: keywords, isLoading: isLoadingKeywords } =
    useGetMovieKeywordsQuery(id);
  const { data: recommendations, isLoading: isLoadingRecommendations } =
    useGetMovieRecommendationsQuery(id);
  const { data: reviews, isLoading: isLoadingReviews } =
    useGetMovieReviewsQuery(id);
  const { data: watchProviders, isLoading: isLoadingProviders } =
    useGetMovieWatchProvidersQuery(id);
  const [isInWatchlist, setIsInWatchlist] = useState(false);
  const [isWatched, setIsWatched] = useState(false);
  const [userRating, setUserRating] = useState("");
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [userReview, setUserReview] = useState("");
  const [existingUserReview, setExistingUserReview] = useState(null);
  const [isEditingReview, setIsEditingReview] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [visibleReviews, setVisibleReviews] = useState(3);
  const [rating, setRating] = useState(null);
  const [interestCount, setInterestCount] = useState(0);
  const [isInterested, setIsInterested] = useState(false);
  const [interestLoading, setInterestLoading] = useState(true);

  const [movieStatus, setMovieStatus] = useState({
    inWatchlist: false,
    watched: false,
    rated: null,
    favourite: false,
  });

  // Sample movie data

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

  const handleReviewSubmit = async () => {
    if (!userReview.trim()) return;
    try {
      const ratingToSubmit = existingUserReview?.rating || userRating || null;
      await submitReview(movieData.id, userReview, ratingToSubmit); // movie rating optional
      const updatedReview = {
        ...(existingUserReview || {}),
        snippet: userReview,
        rating: ratingToSubmit,
        timestamp: Date.now(),
      };
      setExistingUserReview(updatedReview);
      setShowReviewModal(false);
      setIsEditingReview(false);
      setUserReview("");
    } catch (error) {
      console.error(error);
      alert("Error submitting review");
    }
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

  const tabs = [
    { id: "overview", label: "Overview", icon: Award },
    { id: "cast", label: "Cast", icon: Users },
    { id: "watch", label: "Watch", icon: Play },
    { id: "media", label: "Media", icon: Camera },
    { id: "recommendations", label: "More", icon: ChevronRight },
  ];

  if (
    isLoadingMovie ||
    isLoadingCredits ||
    isLoadingKeywords ||
    isLoadingRecommendations ||
    isLoadingReviews ||
    isLoadingProviders
  ) {
    return <MovieDetailsSkeleton />;
  }
  const { cast = [], crew = [] } = credits || {};
  const movieKeywords = keywords?.keywords || [];
  const recommendedMovies = recommendations?.results || [];

  const movieReviews = reviews?.results || [];
  const WatchProvidersIn = watchProviders?.results?.IN || {};
  // console.log(WatchProvidersIn);

  return (
    <div className="min-h-screen z-50  bg-black text-white">
      {/* Hero Section */}
      <Hero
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
        existingUserReview={existingUserReview}
        setExistingUserReview={setExistingUserReview}
      />

      {/* Content Tabs */}
      <div className="bg-gradient-to-b from-black to-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-0">
          {/* Tab Navigation */}
          <div className="flex gap-1 mb-8 bg-white/5 backdrop-blur-sm rounded-xl p-2 overflow-x-auto">
            {tabs.map((tab) => {
              const IconComponent = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-3 rounded-lg font-semibold transition-all duration-300 whitespace-nowrap ${
                    activeTab === tab.id
                      ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg"
                      : "text-gray-400 hover:text-white hover:bg-white/10"
                  }`}
                >
                  <IconComponent className="w-4 h-4" />
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab Content */}
          <div className="bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 p-6 lg:p-8">
            {activeTab === "overview" && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                      <Award className="w-6 h-6 text-yellow-400" />
                      Movie Details
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div className="bg-gradient-to-br from-green-600/20 to-green-800/20 rounded-xl p-6 border border-green-500/30">
                        <h3 className="font-semibold text-green-400 mb-2">
                          Budget
                        </h3>
                        <p className="text-2xl font-bold">
                          {formatCurrency(movieData.budget)}
                        </p>
                      </div>
                      <div className="bg-gradient-to-br from-blue-600/20 to-blue-800/20 rounded-xl p-6 border border-blue-500/30">
                        <h3 className="font-semibold text-blue-400 mb-2">
                          Revenue
                        </h3>
                        <p className="text-2xl font-bold">
                          {formatCurrency(movieData.revenue)}
                        </p>
                      </div>
                      <div className="bg-gradient-to-br from-purple-600/20 to-purple-800/20 rounded-xl p-6 border border-purple-500/30">
                        <h3 className="font-semibold text-purple-400 mb-2">
                          Release Date
                        </h3>
                        <p className="text-xl font-bold">
                          {new Date(
                            movieData.release_date
                          ).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="bg-gradient-to-br from-yellow-600/20 to-yellow-800/20 rounded-xl p-6 border border-yellow-500/30">
                        <h3 className="font-semibold text-yellow-400 mb-2">
                          Runtime
                        </h3>
                        <p className="text-xl font-bold">
                          {formatRuntime(movieData.runtime)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold mb-4">Keywords</h2>
                    <div className="flex flex-wrap gap-2">
                      {movieKeywords.map((keyword) => (
                        <span
                          key={keyword.id}
                          className="px-3 py-2 bg-gradient-to-r from-gray-700 to-gray-600 rounded-full text-sm font-medium border border-gray-500/50 hover:from-gray-600 hover:to-gray-500 transition-all"
                        >
                          #{keyword.name}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h2 className="text-2xl font-bold mb-4">Production</h2>
                    <div className="space-y-3">
                      {movieData.production_companies.map((company) => (
                        <div
                          key={company.id}
                          className="flex items-center gap-3 p-3 bg-white/5 rounded-lg border border-white/10"
                        >
                          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                            <span className="text-xs font-bold">
                              {company.name.charAt(0)}
                            </span>
                          </div>
                          <span className="text-gray-300">{company.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "cast" && (
              <div className="space-y-8">
                <div>
                  <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                    <Users className="w-6 h-6 text-blue-400" />
                    Main Cast
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                    {cast.map((person) => (
                      <div key={person.id} className="group cursor-pointer">
                        <div className="relative overflow-hidden rounded-xl mb-3">
                          <img
                            src={`https://image.tmdb.org/t/p/w185${person.profile_path}`}
                            alt={person.name}
                            className="w-full h-48 sm:h-56 object-cover group-hover:scale-110 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                        </div>
                        <h3 className="font-semibold text-sm mb-1">
                          {person.name}
                        </h3>
                        <p className="text-xs text-gray-400">
                          {person.character}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h2 className="text-2xl font-bold mb-6">Key Crew</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {crew.map((person) => (
                      <div
                        key={person.id}
                        className="bg-gradient-to-br from-white/5 to-white/10 rounded-xl p-4 border border-white/10 hover:border-white/20 transition-all"
                      >
                        <h3 className="font-semibold mb-1">{person.name}</h3>
                        <p className="text-gray-400 text-sm">{person.job}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "watch" && (
              <div>
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                  <Play className="w-6 h-6 text-green-400" />
                  Where to Watch
                </h2>
                <div className="space-y-6">
                  <h3 className="text-xl font-semibold flex items-center gap-2">
                    <Globe className="w-5 h-5" />
                    India
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {WatchProvidersIn.flatrate && (
                      <div className="bg-gradient-to-br from-green-600/20 to-green-800/20 rounded-xl p-6 border border-green-500/30">
                        <h4 className="text-lg font-semibold mb-4 text-green-400">
                          🎬 Stream
                        </h4>
                        <div className="space-y-3">
                          {WatchProvidersIn.flatrate.map((provider) => (
                            <div
                              key={provider.provider_id}
                              className="flex items-center gap-3 p-3 bg-white/10 rounded-lg hover:bg-white/20 transition-all"
                            >
                              <img
                                src={`https://image.tmdb.org/t/p/w92${provider.logo_path}`}
                                alt={provider.provider_name}
                                className="w-10 h-10 rounded-lg"
                              />
                              <span className="font-medium">
                                {provider.provider_name}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {WatchProvidersIn.rent && (
                      <div className="bg-gradient-to-br from-yellow-600/20 to-yellow-800/20 rounded-xl p-6 border border-yellow-500/30">
                        <h4 className="text-lg font-semibold mb-4 text-yellow-400">
                          💰 Rent
                        </h4>
                        <div className="space-y-3 cursor-pointer">
                          {WatchProvidersIn.rent.map((provider) => (
                            <div
                              key={provider.provider_id}
                              className="flex items-center gap-3 p-3 bg-white/10 rounded-lg hover:bg-white/20 transition-all"
                            >
                              <img
                                src={`https://image.tmdb.org/t/p/w92${provider.logo_path}`}
                                alt={provider.provider_name}
                                className="w-10 h-10 rounded-lg"
                              />
                              <span className="font-medium">
                                {provider.provider_name}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {WatchProvidersIn.buy && (
                      <div className="bg-gradient-to-br from-blue-600/20 to-blue-800/20 rounded-xl p-6 border border-blue-500/30">
                        <h4 className="text-lg font-semibold mb-4 text-blue-400">
                          🛒 Buy
                        </h4>
                        <div className="space-y-3 cursor-pointer">
                          {WatchProvidersIn.buy.map((provider) => (
                            <div
                              key={provider.provider_id}
                              className="flex items-center gap-3 p-3 bg-white/10 rounded-lg hover:bg-white/20 transition-all"
                            >
                              <img
                                src={`https://image.tmdb.org/t/p/w92${provider.logo_path}`}
                                alt={provider.provider_name}
                                className="w-10 h-10 rounded-lg"
                              />
                              <span className="font-medium">
                                {provider.provider_name}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="text-center">
                    <a
                      href={WatchProvidersIn.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 rounded-xl font-semibold transition-all duration-300 shadow-lg"
                    >
                      <Play className="w-5 h-5" />
                      View All Watch Options
                    </a>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "media" && (
              <div className="text-center py-12">
                <Camera className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h2 className="text-2xl font-bold mb-4">Media Gallery</h2>
                <p className="text-gray-400">
                  Photos, videos, and behind-the-scenes content coming soon...
                </p>
              </div>
            )}

            {activeTab === "recommendations" && (
              <div>
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                  <ChevronRight className="w-6 h-6 text-purple-400" />
                  You Might Also Like
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {recommendations.map((movie) => (
                    <div key={movie.id} className="group cursor-pointer">
                      <div className="relative overflow-hidden rounded-xl mb-4">
                        <img
                          src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                          alt={movie.title}
                          className="w-full h-80 object-cover group-hover:scale-110 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                          <div className="absolute bottom-4 left-4 right-4">
                            <div className="flex items-center gap-2 mb-2">
                              <Star className="w-4 h-4 text-yellow-400 fill-current" />
                              <span className="text-sm font-semibold">
                                {movie.vote_average.toFixed(1)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <h3 className="font-semibold text-lg mb-2 group-hover:text-blue-400 transition-colors">
                        {movie.title}
                      </h3>
                      <p className="text-gray-400 text-sm mb-2">
                        {new Date(movie.release_date).getFullYear()}
                      </p>
                      <p className="text-gray-300 text-sm line-clamp-3">
                        {movie.overview}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="bg-gradient-to-b from-gray-900 to-black py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Title Section */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg">
                    <ChevronRight className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent">
                      Recommended Movies
                    </h2>
                    <p className="text-gray-400 text-sm mt-1">
                      Discover similar films you might enjoy
                    </p>
                  </div>
                </div>
                <div className="hidden md:flex items-center gap-2 text-sm text-gray-400">
                  <span className="px-3 py-1 bg-white/5 rounded-full border border-white/10">
                    {recommendedMovies.length} Movies
                  </span>
                </div>
              </div>
              <div className="h-1 w-full bg-gradient-to-r from-transparent via-purple-500/50 to-transparent rounded-full"></div>
            </div>

            {/* Slider */}
            <Slider movies={recommendedMovies} />
          </div>
        </div>
      </div>

      {/* Reviews Section - Moved below tabs */}
      <div className="bg-gradient-to-b from-gray-900 to-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 p-6 lg:p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Star className="w-6 h-6 text-yellow-400" />
                User Reviews
              </h2>
              <span className="text-sm text-gray-400 bg-white/5 px-3 py-1 rounded-full border border-white/10">
                {movieReviews.length} Reviews
              </span>
            </div>

            {movieReviews.length === 0 ? (
              <div className="text-center py-12">
                <Star className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400 text-lg">No reviews yet</p>
                <p className="text-gray-500 text-sm mt-2">
                  Be the first to review this movie!
                </p>
              </div>
            ) : (
              <>
                <div className="space-y-6">
                  {movieReviews
                    .slice(0, visibleReviews)
                    .map((review, index) => (
                      <div
                        key={index}
                        className="bg-gradient-to-r from-white/5 to-white/10 rounded-xl p-6 border border-white/10 hover:border-white/20 transition-all"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
                          <div className="flex items-center gap-2">
                            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                              <span className="font-bold text-sm">
                                {review.author.charAt(0).toUpperCase()}
                              </span>
                            </div>
                            <span className="font-semibold">
                              {review.author}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="flex items-center gap-1">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-4 h-4 ${
                                    review.author_details?.rating &&
                                    i <
                                      Math.floor(
                                        review.author_details.rating / 2
                                      )
                                      ? "text-yellow-400 fill-current"
                                      : "text-gray-600"
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="text-sm text-gray-400">
                              {new Date(review.created_at).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                        <p className="text-gray-200 leading-relaxed">
                          {review.content}
                        </p>
                      </div>
                    ))}
                </div>

                {/* Load More Button */}
                {visibleReviews < movieReviews.length && (
                  <div className="text-center mt-8">
                    <button
                      onClick={() => setVisibleReviews((prev) => prev + 3)}
                      className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-xl font-semibold transition-all duration-300 shadow-lg hover:shadow-purple-500/50"
                    >
                      <ChevronRight className="w-5 h-5" />
                      Load More Reviews ({movieReviews.length -
                        visibleReviews}{" "}
                      remaining)
                    </button>
                  </div>
                )}

                {/* Show Less Button (when more than 3 are visible) */}
                {visibleReviews > 3 &&
                  visibleReviews >= movieReviews.length && (
                    <div className="text-center mt-4">
                      <button
                        onClick={() => setVisibleReviews(3)}
                        className="inline-flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 rounded-xl font-semibold transition-all duration-300"
                      >
                        Show Less
                      </button>
                    </div>
                  )}
              </>
            )}
          </div>
        </div>
      </div>
      {/* Review Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-gradient-to-br from-gray-900 to-black border border-white/20 rounded-2xl p-6 w-full max-w-2xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">
                {existingUserReview && !isEditingReview
                  ? "Your Review"
                  : "Write a Review"}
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

            {existingUserReview && !isEditingReview ? (
              <>
                <div className="bg-white/5 rounded-lg p-4 border border-white/10 mb-6">
                  <div className="flex items-center gap-2 mb-2">
                    {existingUserReview.rating && (
                      <div className="flex items-center gap-1">
                        {Array.from({ length: existingUserReview.rating }).map(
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
                  <p className="text-gray-200 text-sm leading-relaxed mb-2">
                    {existingUserReview.snippet}
                  </p>
                  {existingUserReview.timestamp && (
                    <p className="text-gray-400 text-xs">
                      {new Date(
                        existingUserReview.timestamp
                      ).toLocaleDateString()}
                    </p>
                  )}
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      setIsEditingReview(true);
                      setUserReview(existingUserReview.snippet);
                      setUserRating(
                        ratingOptions.find(
                          (opt) =>
                            ratingOptions.indexOf(opt) ===
                            existingUserReview.rating - 1
                        )?.value || ""
                      );
                    }}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 rounded-lg font-semibold transition-all"
                  >
                    Edit Review
                  </button>
                  <button
                    onClick={() => setShowReviewModal(false)}
                    className="flex-1 px-6 py-3 bg-white/10 hover:bg-white/20 rounded-lg font-semibold transition-all"
                  >
                    Close
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="mb-6">
                  <label className="block font-semibold mb-3">
                    Your Review
                  </label>
                  <textarea
                    value={userReview}
                    onChange={(e) => setUserReview(e.target.value)}
                    placeholder="Share your thoughts about this movie..."
                    className="w-full h-32 bg-white/5 border border-white/20 rounded-lg p-4 text-white placeholder-gray-400 focus:border-blue-500 focus:outline-none resize-none"
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={handleReviewSubmit}
                    disabled={!userReview.trim()}
                    className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed px-6 py-3 rounded-lg font-semibold transition-all"
                  >
                    {isEditingReview ? "Update Review" : "Submit Review"}
                  </button>
                  <button
                    onClick={() => {
                      setShowReviewModal(false);
                      setIsEditingReview(false);
                    }}
                    className="px-6 py-3 bg-white/10 hover:bg-white/20 rounded-lg font-semibold transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MovieDetails;
