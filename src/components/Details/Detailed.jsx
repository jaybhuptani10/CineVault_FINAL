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

const MovieDetails = () => {
  const [isInWatchlist, setIsInWatchlist] = useState(false);
  const [isWatched, setIsWatched] = useState(false);
  const [userRating, setUserRating] = useState("");
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [userReview, setUserReview] = useState("");
  const [activeTab, setActiveTab] = useState("overview");

  // Sample movie data
  const movieData = {
    id: 278,
    title: "The Shawshank Redemption",
    original_title: "The Shawshank Redemption",
    tagline: "Fear can hold you prisoner. Hope can set you free.",
    overview:
      "Imprisoned in the 1940s for the double murder of his wife and her lover, upstanding banker Andy Dufresne begins a new life at the Shawshank prison, where he puts his accounting skills to work for an amoral warden. During his long stretch in prison, Dufresne comes to be admired by the other inmates -- including an older prisoner named Red -- for his integrity and unquenchable sense of hope.",
    poster_path: "/9cqNxx0GxF0bflZmeSMuL5tnGzr.jpg",
    backdrop_path: "/pNjh59JSxChQktamG3LMp9ZoQzp.jpg",
    release_date: "1994-09-23",
    runtime: 142,
    vote_average: 8.712,
    vote_count: 28865,
    budget: 25000000,
    revenue: 28341469,
    genres: [
      { id: 18, name: "Drama" },
      { id: 80, name: "Crime" },
    ],
    production_companies: [
      {
        id: 97,
        name: "Castle Rock Entertainment",
        logo_path: "/qv3ih9pR9w2XNKZDsqDqAGuZjqc.png",
      },
    ],
  };

  const cast = [
    {
      id: 504,
      name: "Tim Robbins",
      character: "Andy Dufresne",
      profile_path: "/djLVFETFTvPyVUdrd7aLVykobof.jpg",
    },
    {
      id: 192,
      name: "Morgan Freeman",
      character: "Ellis Boyd 'Red' Redding",
      profile_path: "/jPsLqiYGSofU4s6BjrxnefMfabb.jpg",
    },
  ];

  const crew = [
    {
      id: 4028,
      name: "Niki Marvin",
      job: "Producer",
    },
    {
      id: 153,
      name: "Thomas Newman",
      job: "Original Music Composer",
    },
    {
      id: 151,
      name: "Roger Deakins",
      job: "Director of Photography",
    },
  ];

  const keywords = [
    { id: 378, name: "prison" },
    { id: 6054, name: "friendship" },
  ];

  const reviews = [
    {
      author: "elshaarawy",
      rating: 9,
      content: "very good movie 9.5/10",
      created_at: "2016-04-29T18:08:41.892Z",
    },
    {
      author: "MovieBuff92",
      rating: 10,
      content:
        "An absolute masterpiece that stands the test of time. The performances by Tim Robbins and Morgan Freeman are nothing short of spectacular. Every scene is crafted with precision and emotional depth.",
      created_at: "2023-08-15T14:22:18.892Z",
    },
    {
      author: "CinemaLover",
      rating: 8,
      content:
        "One of the greatest films ever made. The story of hope and redemption is beautifully told. The cinematography and score complement the narrative perfectly.",
      created_at: "2024-01-10T09:15:32.892Z",
    },
  ];

  const watchProviders = {
    US: {
      link: "https://www.themoviedb.org/movie/278-the-shawshank-redemption/watch?locale=US",
      flatrate: [
        {
          logo_path: "/pbpMk2JmcoNnQwx5JGpXngfoWtp.jpg",
          provider_id: 8,
          provider_name: "Netflix",
        },
      ],
      rent: [
        {
          logo_path: "/peURlLlr8jggOwK53fJ5wdQl05y.jpg",
          provider_id: 2,
          provider_name: "Apple TV",
        },
      ],
      buy: [
        {
          logo_path: "/q6tl6Ib6X5FT80RMlcDbexIo4St.jpg",
          provider_id: 3,
          provider_name: "Google Play Movies",
        },
      ],
    },
  };

  const recommendations = [
    {
      id: 238,
      title: "The Godfather",
      original_title: "The Godfather",
      overview:
        "Spanning the years 1945 to 1955, a chronicle of the fictional Italian-American Corleone crime family. When organized crime family patriarch, Vito Corleone barely survives an attempt on his life, his youngest son, Michael steps in to take care of the would-be killers, launching a campaign of bloody revenge.",
      poster_path: "/3bhkrj58Vtu7enYsRolD1fZdja1.jpg",
      backdrop_path: "/tmU7GeKVybMWFButWEGl2M4GeiP.jpg",
      vote_average: 8.685,
      vote_count: 21821,
      release_date: "1972-03-14",
      genre_ids: [18, 80],
      popularity: 29.5787,
    },
    {
      id: 424,
      title: "Schindler's List",
      original_title: "Schindler's List",
      overview:
        "The true story of how businessman Oskar Schindler saved over a thousand Jewish lives from the Nazis while they worked as slaves in his factory during World War II.",
      poster_path: "/sF1U4EUQS8YHUYjNl3pMGNIQyr0.jpg",
      backdrop_path: "/zb6fM1CX41D9rF9hdgclu0peUmy.jpg",
      vote_average: 8.566,
      vote_count: 16691,
      release_date: "1993-12-15",
      genre_ids: [18, 36, 10752],
      popularity: 13.2439,
    },
    {
      id: 680,
      title: "Pulp Fiction",
      original_title: "Pulp Fiction",
      overview:
        "A burger-loving hit man, his philosophical partner, a drug-addled gangster's moll and a washed-up boxer converge in this sprawling, comedic crime caper.",
      poster_path: "/d5iIlFn5s0ImszYzBPb8JPIfbXD.jpg",
      backdrop_path: "/suaEOtk1N1sgg2MTM7oZd2cfVp3.jpg",
      vote_average: 8.488,
      vote_count: 27482,
      release_date: "1994-09-10",
      genre_ids: [18, 80],
      popularity: 98.412,
    },
  ];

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

  const handleRatingSelect = (rating) => {
    setUserRating(rating);
    if (!isWatched) {
      setIsWatched(true);
    }
  };

  const handleReviewSubmit = () => {
    if (userReview.trim()) {
      console.log("Review submitted:", userReview);
      setShowReviewModal(false);
      setUserReview("");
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

  // Moctale Meter Component

  const tabs = [
    { id: "overview", label: "Overview", icon: Award },
    { id: "cast", label: "Cast", icon: Users },
    { id: "watch", label: "Watch", icon: Play },
    { id: "media", label: "Media", icon: Camera },
    { id: "recommendations", label: "More", icon: ChevronRight },
  ];

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Hero Section */}
      <Hero
        movieData={movieData}
        formatRuntime={formatRuntime}
        isInWatchlist={isInWatchlist}
        isWatched={isWatched}
        setIsInWatchlist={setIsInWatchlist}
        setShowReviewModal={setShowReviewModal}
        ratingOptions={ratingOptions}
        userRating={userRating}
      />

      {/* Content Tabs */}
      <div className="bg-gradient-to-b from-black to-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
                      {keywords.map((keyword) => (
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
                {Object.entries(watchProviders).map(([country, providers]) => (
                  <div key={country} className="space-y-6">
                    <h3 className="text-xl font-semibold flex items-center gap-2">
                      <Globe className="w-5 h-5" />
                      {country === "US" ? "United States" : country}
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {providers.flatrate && (
                        <div className="bg-gradient-to-br from-green-600/20 to-green-800/20 rounded-xl p-6 border border-green-500/30">
                          <h4 className="text-lg font-semibold mb-4 text-green-400">
                            🎬 Stream
                          </h4>
                          <div className="space-y-3">
                            {providers.flatrate.map((provider) => (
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

                      {providers.rent && (
                        <div className="bg-gradient-to-br from-yellow-600/20 to-yellow-800/20 rounded-xl p-6 border border-yellow-500/30">
                          <h4 className="text-lg font-semibold mb-4 text-yellow-400">
                            💰 Rent
                          </h4>
                          <div className="space-y-3">
                            {providers.rent.map((provider) => (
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

                      {providers.buy && (
                        <div className="bg-gradient-to-br from-blue-600/20 to-blue-800/20 rounded-xl p-6 border border-blue-500/30">
                          <h4 className="text-lg font-semibold mb-4 text-blue-400">
                            🛒 Buy
                          </h4>
                          <div className="space-y-3">
                            {providers.buy.map((provider) => (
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
                        href={providers.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 rounded-xl font-semibold transition-all duration-300 shadow-lg"
                      >
                        <Play className="w-5 h-5" />
                        View All Watch Options
                      </a>
                    </div>
                  </div>
                ))}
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
      </div>
      {/* Reviews Section - Moved below tabs */}
      <div className="bg-gradient-to-b from-gray-900 to-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 p-6 lg:p-8">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <Star className="w-6 h-6 text-yellow-400" />
              User Reviews
            </h2>
            <div className="space-y-6">
              {reviews.map((review, index) => (
                <div
                  key={index}
                  className="bg-gradient-to-r from-white/5 to-white/10 rounded-xl p-6 border border-white/10"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                        <span className="font-bold text-sm">
                          {review.author.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <span className="font-semibold">{review.author}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < Math.floor(review.rating / 2)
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
          </div>
        </div>
      </div>
      {/* Review Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-gradient-to-br from-gray-900 to-black border border-white/20 rounded-2xl p-6 w-full max-w-2xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">Write a Review</h2>
              <button
                onClick={() => setShowReviewModal(false)}
                className="p-2 hover:bg-white/10 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mb-6">
              <h3 className="font-semibold mb-3">Your Rating</h3>
              <div className="grid grid-cols-2 gap-3">
                {ratingOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => setUserRating(option.value)}
                    className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${
                      userRating === option.value
                        ? `bg-gradient-to-r ${option.color} border-white`
                        : "bg-white/5 border-white/20 hover:border-white/40"
                    }`}
                  >
                    <span className="text-xl">{option.emoji}</span>
                    <span className="font-medium">{option.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-6">
              <label className="block font-semibold mb-3">Your Review</label>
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
                disabled={!userRating || !userReview.trim()}
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed px-6 py-3 rounded-lg font-semibold transition-all"
              >
                Submit Review
              </button>
              <button
                onClick={() => setShowReviewModal(false)}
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
