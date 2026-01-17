import React, { useState, useEffect } from "react";
import {
  Film,
  TrendingUp,
  Flame,
  Search,
  Menu,
  Play,
  Star,
  Clock,
  Calendar,
} from "lucide-react";
import ContentSection from "../../component/ContentSection";
import InterestCard from "../../component/InterestCard";
import { useDispatch, useSelector } from "react-redux";
import { fetchMovies } from "../../../store/moviesSlice";
import { fetchUserMovies } from "../../../store/userMovieSlice";
import { fetchSearchRecommendations } from "../../../store/searchRecommendations.slice";
import { fetchRecommendationsBecauseYouWatched } from "../../../store/recommendMovieSlice";
import { fetchGenreBasedRecommendations } from "../../../store/genreBasedRecommendSlice";
import {
  fetchMostInterested,
  fetchMyInterests,
} from "../../../store/interestSlice";

export default function Home() {
  const dispatch = useDispatch();
  const { moviesByEndpoint, loadingByEndpoint } = useSelector(
    (state) => state.movies,
  );
  const { movies: userMovies, loading: userMoviesLoading } = useSelector(
    (state) => state.userMovies,
  );
  const { recommendations, loading: recommendationsLoading } = useSelector(
    (state) => state.searchRecommendations,
  );
  const {
    seed,
    recommendations: watchedRecommendations,
    loading: watchedLoading,
  } = useSelector((state) => state.recommendMovies);
  const {
    seed: genreSeed,
    recommendations: genreRecommendations,
    loading: genreLoading,
  } = useSelector((state) => state.genreBasedRecommend);
  const { mostInterested: rawInterestData = [], loading: interestLoading } =
    useSelector((state) => state.interest || {});
  const [timeFilter, setTimeFilter] = useState("This Month");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchMovies("popular"));
    dispatch(fetchMovies("now_playing"));
    dispatch(fetchMovies({ endpoint: "upcoming", params: { region: "IN" } }));
    dispatch(fetchMovies("top_rated"));
    dispatch(fetchUserMovies());
    dispatch(fetchSearchRecommendations());
    dispatch(fetchRecommendationsBecauseYouWatched());
    dispatch(fetchGenreBasedRecommendations());
    dispatch(fetchMostInterested());
    dispatch(fetchMyInterests());
  }, [dispatch]);

  // Get data from Redux - Talk Of The Town
  const trendingMovies = (moviesByEndpoint["popular"] || [])
    .slice(0, 10)
    .map((movie) => ({
      id: movie.id,
      title: movie.title,
      subtitle: movie.release_date
        ? new Date(movie.release_date).getFullYear().toString()
        : "Movie",
      image: movie.poster_path
        ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
        : "https://via.placeholder.com/300x450?text=No+Image",
      gradient: "from-red-900 to-red-600",
      rating: movie.vote_average ? movie.vote_average.toFixed(1) : "N/A",
      badge: movie.vote_average >= 8 ? "HOT" : null,
    }));

  // New Releases (Now Playing)
  const newReleases = (moviesByEndpoint["now_playing"] || [])
    .slice(0, 6)
    .map((movie) => ({
      id: movie.id,
      title: movie.title,
      subtitle: movie.release_date
        ? new Date(movie.release_date).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })
        : "Now Playing",
      image: movie.poster_path
        ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
        : "https://via.placeholder.com/300x450?text=No+Image",
      gradient: "from-cyan-900 to-blue-600",
      rating: movie.vote_average ? movie.vote_average.toFixed(1) : "N/A",
      badge: "NEW",
    }));

  // Upcoming Movies (India)
  const upcomingMovies = (moviesByEndpoint["upcoming"] || [])
    .filter((m) => new Date(m.release_date) > new Date()) // Ensure strictly future
    .slice(0, 10)
    .map((movie) => ({
      id: movie.id,
      title: movie.title,
      subtitle: movie.release_date
        ? new Date(movie.release_date).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })
        : "Coming Soon",
      image: movie.poster_path
        ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
        : "https://via.placeholder.com/300x450?text=No+Image",
      gradient: "from-pink-900 to-rose-600",
      rating: "N/A",
      badge: "SOON",
    }));

  // Recently Watched - formatted for ContentSection
  const recentlyWatchedFormatted = (Array.isArray(userMovies) ? userMovies : [])
    .filter((movie) => movie.status === "watched")
    .sort(
      (a, b) =>
        new Date(b.watchedAt).getTime() - new Date(a.watchedAt).getTime(),
    ) // Sort by watchedAt descending
    .slice(0, 10)
    .map((movie) => ({
      id: movie.movieId,
      title: movie.title || "Unknown",
      subtitle: movie.releaseDate
        ? new Date(movie.releaseDate).getFullYear().toString()
        : "Watched",
      image:
        movie.poster ||
        movie.image ||
        "https://via.placeholder.com/300x450?text=No+Image",
      gradient: "from-green-900 to-emerald-600",
      rating: movie.rating || movie.voteAverage?.toFixed(1) || "N/A",
      badge: "WATCHED",
    }));

  // Top Rated
  const topRatedMovies = (moviesByEndpoint["top_rated"] || [])
    .slice(0, 10)
    .map((movie) => ({
      id: movie.id,
      title: movie.title,
      subtitle: movie.release_date
        ? new Date(movie.release_date).getFullYear().toString()
        : "Movie",
      image: movie.poster_path
        ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
        : "https://via.placeholder.com/300x450?text=No+Image",
      gradient: "from-amber-900 to-orange-600",
      rating: movie.vote_average ? movie.vote_average.toFixed(1) : "N/A",
      badge: movie.vote_average >= 8.5 ? "★ TOP" : null,
    }));

  // Search Recommendations
  const searchRecommendationsFormatted = recommendations
    .slice(0, 10)
    .map((movie) => ({
      id: movie.tmdbMovieId,
      title: movie.title,
      subtitle: movie.releaseYear ? movie.releaseYear.toString() : "Movie",
      image:
        movie.poster || "https://via.placeholder.com/300x450?text=No+Image",
      gradient: "from-blue-900 to-indigo-600",
      rating: "N/A",
      badge: "RECOMMENDED",
    }));

  // Because You Watched Recommendations
  const watchedRecommendationsFormatted = (watchedRecommendations || [])
    .slice(0, 10)
    .map((movie) => ({
      id: movie.id,
      title: movie.title,
      subtitle: movie.release_date
        ? new Date(movie.release_date).getFullYear().toString()
        : "Movie",
      image: movie.poster_path
        ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
        : "https://via.placeholder.com/300x450?text=No+Image",
      gradient: "from-purple-900 to-pink-600",
      rating: movie.vote_average ? movie.vote_average.toFixed(1) : "N/A",
      badge: "BECAUSE YOU WATCHED",
    }));

  // Genre-Based Recommendations
  const genreRecommendationsFormatted = (
    Array.isArray(genreRecommendations) ? genreRecommendations : []
  )
    .slice(0, 10)
    .map((movie) => ({
      id: movie.movieId,
      title: movie.title,
      subtitle: movie.releaseYear ? movie.releaseYear.toString() : "Movie",
      image:
        movie.poster || "https://via.placeholder.com/300x450?text=No+Image",
      gradient: "from-blue-900 to-indigo-600",
      rating: movie.voteAverage ? movie.voteAverage.toFixed(1) : "N/A",
      badge: "GENRE BASED",
    }));

  // Most Interested - Sidebar data from Redux
  const formatCount = (num) => {
    if (num >= 1000) return (num / 1000).toFixed(1) + "K";
    return num.toString();
  };

  const mostInterested = rawInterestData.map((movie, index) => ({
    rank: index + 1,
    title: movie.title,
    date: movie.release_date
      ? new Date(movie.release_date).toLocaleDateString("en-US", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "Coming Soon",
    status: "Upcoming",
    interested: formatCount(movie.interestCount || 0),
    image: movie.poster_path
      ? `https://image.tmdb.org/t/p/w200${movie.poster_path}`
      : "https://via.placeholder.com/100x150?text=No+Image",
  }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-black to-gray-950 text-white overflow-x-hidden">
      {/* Main Container */}
      <div className="max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 md:py-12 lg:py-20">
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
          {/* Main Content */}
          <div className="flex-1 min-w-0">
            {/* Talk Of The Town Section */}
            {loadingByEndpoint["popular"] ? (
              <div className="mb-8 sm:mb-10 lg:mb-12">
                <div className="flex items-center justify-between mb-4 sm:mb-6 px-4 sm:px-6 lg:px-0">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 text-purple-400" />
                    <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold ">
                      Talk Of The Town
                    </h2>
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4 px-4 sm:px-6 lg:px-0">
                  {Array(10)
                    .fill(0)
                    .map((_, i) => (
                      <div
                        key={i}
                        className="aspect-[2/3] bg-gray-800/50 rounded-xl animate-pulse"
                      ></div>
                    ))}
                </div>
              </div>
            ) : (
              <ContentSection
                title="Talk Of The Town"
                icon={TrendingUp}
                movies={trendingMovies}
                layout="grid"
              />
            )}

            {/* Recently Watched Section */}
            {userMoviesLoading ? (
              <div className="mb-8 sm:mb-10 lg:mb-12">
                <div className="flex items-center justify-between mb-4 sm:mb-6 px-4 sm:px-6 lg:px-0">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <Clock className="w-5 h-5 sm:w-6 sm:h-6 text-purple-400" />
                    <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold">
                      Recently Watched
                    </h2>
                  </div>
                </div>
                <div className="flex gap-3 sm:gap-4 overflow-x-auto pb-4 scrollbar-hide -mx-4 sm:-mx-6 lg:-mx-0 px-4 sm:px-6 lg:px-0">
                  {Array(5)
                    .fill(0)
                    .map((_, i) => (
                      <div
                        key={i}
                        className="aspect-[2/3] bg-gray-800/50 rounded-xl animate-pulse flex-shrink-0 w-40 sm:w-48 md:w-56"
                      ></div>
                    ))}
                </div>
              </div>
            ) : recentlyWatchedFormatted.length > 0 ? (
              <ContentSection
                title="Recently Watched"
                icon={Clock}
                movies={recentlyWatchedFormatted}
                layout="scroll"
              />
            ) : null}

            {/* Because You Watched Section */}
            {watchedLoading ? (
              <div className="mb-8 sm:mb-10 lg:mb-12">
                <div className="flex items-center justify-between mb-4 sm:mb-6 px-4 sm:px-6 lg:px-0">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <Film className="w-5 h-5 sm:w-6 sm:h-6 text-purple-400" />
                    <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold">
                      Because You Watched
                    </h2>
                  </div>
                </div>
                <div className="flex gap-3 sm:gap-4 overflow-x-auto pb-4 scrollbar-hide -mx-4 sm:-mx-6 lg:-mx-0 px-4 sm:px-6 lg:px-0">
                  {Array(5)
                    .fill(0)
                    .map((_, i) => (
                      <div
                        key={i}
                        className="aspect-[2/3] bg-gray-800/50 rounded-xl animate-pulse flex-shrink-0 w-40 sm:w-48 md:w-56"
                      ></div>
                    ))}
                </div>
              </div>
            ) : watchedRecommendationsFormatted.length > 0 ? (
              <ContentSection
                title={`Because You Watched ${
                  seed?.title ? `"${seed.title}"` : ""
                }`}
                icon={Film}
                movies={watchedRecommendationsFormatted}
                layout="scroll"
              />
            ) : null}

            {/* Genre-Based Recommendations Section */}
            {genreLoading ? (
              <div className="mb-8 sm:mb-10 lg:mb-12">
                <div className="flex items-center justify-between mb-4 sm:mb-6 px-4 sm:px-6 lg:px-0">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <Star className="w-5 h-5 sm:w-6 sm:h-6 text-purple-400" />
                    <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold">
                      Movies you may like
                    </h2>
                  </div>
                </div>
                <div className="flex gap-3 sm:gap-4 overflow-x-auto pb-4 scrollbar-hide -mx-4 sm:-mx-6 lg:-mx-0 px-4 sm:px-6 lg:px-0">
                  {Array(5)
                    .fill(0)
                    .map((_, i) => (
                      <div
                        key={i}
                        className="aspect-[2/3] bg-gray-800/50 rounded-xl animate-pulse flex-shrink-0 w-40 sm:w-48 md:w-56"
                      ></div>
                    ))}
                </div>
              </div>
            ) : genreRecommendationsFormatted.length > 0 ? (
              <ContentSection
                title={`Movies you may like`}
                icon={Star}
                movies={genreRecommendationsFormatted}
                layout="scroll"
              />
            ) : null}

            {/* Top Rated Section */}
            {loadingByEndpoint["top_rated"] ? (
              <div className="mb-8 sm:mb-10 lg:mb-12">
                <div className="flex items-center justify-between mb-4 sm:mb-6 px-4 sm:px-6 lg:px-0">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <Star className="w-5 h-5 sm:w-6 sm:h-6 text-purple-400" />
                    <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold">
                      Top Rated
                    </h2>
                  </div>
                </div>
                <div className="flex gap-3 sm:gap-4 overflow-x-auto pb-4 scrollbar-hide -mx-4 sm:-mx-6 lg:-mx-0 px-4 sm:px-6 lg:px-0">
                  {Array(5)
                    .fill(0)
                    .map((_, i) => (
                      <div
                        key={i}
                        className="aspect-[2/3] bg-gray-800/50 rounded-xl animate-pulse flex-shrink-0 w-40 sm:w-48 md:w-56"
                      ></div>
                    ))}
                </div>
              </div>
            ) : (
              <ContentSection
                title="Top Rated"
                icon={Star}
                movies={topRatedMovies}
                layout="scroll"
              />
            )}

            {/* Search Recommendations Section */}
            {recommendationsLoading ? (
              <div className="mb-8 sm:mb-10 lg:mb-12">
                <div className="flex items-center justify-between mb-4 sm:mb-6 px-4 sm:px-6 lg:px-0">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <Star className="w-5 h-5 sm:w-6 sm:h-6 text-purple-400" />
                    <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold">
                      Recommended For You
                    </h2>
                  </div>
                </div>
                <div className="flex gap-3 sm:gap-4 overflow-x-auto pb-4 scrollbar-hide -mx-4 sm:-mx-6 lg:-mx-0 px-4 sm:px-6 lg:px-0">
                  {Array(5)
                    .fill(0)
                    .map((_, i) => (
                      <div
                        key={i}
                        className="aspect-[2/3] bg-gray-800/50 rounded-xl animate-pulse flex-shrink-0 w-40 sm:w-48 md:w-56"
                      ></div>
                    ))}
                </div>
              </div>
            ) : searchRecommendationsFormatted.length > 0 ? (
              <ContentSection
                title="Recommended For You"
                icon={Star}
                movies={searchRecommendationsFormatted}
                layout="scroll"
              />
            ) : null}

            {/* New Releases Section */}
            {loadingByEndpoint["now_playing"] ? (
              <div className="mb-8 sm:mb-10 lg:mb-12">
                <div className="flex items-center justify-between mb-4 sm:mb-6 px-4 sm:px-6 lg:px-0">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <Calendar className="w-5 h-5 sm:w-6 sm:h-6 text-purple-400" />
                    <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold">
                      New Releases
                    </h2>
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6 px-4 sm:px-6 lg:px-0">
                  {Array(6)
                    .fill(0)
                    .map((_, i) => (
                      <div
                        key={i}
                        className="aspect-[2/3] bg-gray-800/50 rounded-xl animate-pulse"
                      ></div>
                    ))}
                </div>
              </div>
            ) : (
              <ContentSection
                title="New Releases"
                icon={Calendar}
                movies={newReleases}
                layout="featured"
              />
            )}

            {/* Upcoming Movies Section */}
            {loadingByEndpoint["upcoming"] ? (
              <div className="mb-8 sm:mb-10 lg:mb-12">
                <div className="flex items-center justify-between mb-4 sm:mb-6 px-4 sm:px-6 lg:px-0">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <Calendar className="w-5 h-5 sm:w-6 sm:h-6 text-purple-400" />
                    <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold">
                      Coming Soon
                    </h2>
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6 px-4 sm:px-6 lg:px-0">
                  {Array(6)
                    .fill(0)
                    .map((_, i) => (
                      <div
                        key={i}
                        className="aspect-[2/3] bg-gray-800/50 rounded-xl animate-pulse"
                      ></div>
                    ))}
                </div>
              </div>
            ) : (
              <ContentSection
                title="Coming Soon"
                icon={Calendar}
                movies={upcomingMovies}
                layout="featured"
              />
            )}

            {/* Editor's Pick Section */}
            <div className="mt-8 sm:mt-10 lg:mt-12 px-4 sm:px-6 lg:px-0">
              <div className="flex items-center gap-3 mb-4 sm:mb-6">
                <div className="bg-gradient-to-br from-purple-600 to-pink-600 rounded-full p-1.5 sm:p-2">
                  <Film className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                  Editor's Pick Of The Week
                </h2>
              </div>
              <div className="bg-gradient-to-br from-purple-900/30 to-pink-900/30 rounded-xl sm:rounded-2xl p-6 sm:p-8 lg:p-12 border border-purple-500/20 backdrop-blur-sm relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 to-pink-500/5"></div>
                <div className="relative z-10">
                  <p className="text-gray-400 text-sm sm:text-base mb-4">
                    Featured content coming soon...
                  </p>
                  <div className="flex items-center gap-3 text-xs sm:text-sm text-gray-500">
                    <Star className="w-4 h-4" />
                    <span>Curated by our editorial team</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar - Desktop */}
          <div className="hidden lg:block lg:w-80 xl:w-96">
            <div className="sticky top-24">
              <div className="bg-gradient-to-br from-gray-900/60 to-gray-800/40 rounded-2xl p-6 backdrop-blur-md border border-gray-800/50 shadow-2xl">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2">
                    <Flame className="w-6 h-6 text-orange-500" />
                    <h3 className="text-xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                      Most Interested
                    </h3>
                  </div>
                  <select
                    value={timeFilter}
                    onChange={(e) => setTimeFilter(e.target.value)}
                    className="bg-gray-800/60 border border-gray-700/50 rounded-lg px-3 py-1.5 text-sm cursor-pointer hover:bg-gray-800 hover:border-purple-500/50 transition-all focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
                  >
                    <option>This Month</option>
                    <option>This Week</option>
                    <option>Today</option>
                  </select>
                </div>

                <div className="space-y-3">
                  {mostInterested.map((item) => (
                    <InterestCard key={item.rank} item={item} />
                  ))}
                </div>

                {/* Trending Badge */}
                <div className="mt-6 pt-6 border-t border-gray-800/50">
                  <div className="flex items-center justify-center gap-2 text-sm text-gray-400">
                    <TrendingUp className="w-4 h-4 text-orange-500" />
                    <span>Updated hourly</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar - Mobile (Floating Button + Bottom Sheet) */}
          <div className="lg:hidden">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="fixed bottom-6 right-6 z-50 bg-gradient-to-br from-purple-600 to-pink-600 rounded-full p-4 shadow-2xl hover:shadow-purple-500/50 transition-all active:scale-95 hover:scale-110"
              aria-label="View Most Interested"
            >
              <Flame className="w-6 h-6" />
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                {mostInterested.length}
              </span>
            </button>

            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
              <>
                <div
                  className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 animate-fadeIn"
                  onClick={() => setSidebarOpen(false)}
                ></div>
                <div className="fixed bottom-0 left-0 right-0 z-50 bg-gradient-to-br from-gray-900 to-gray-800 rounded-t-3xl p-6 max-h-[85vh] overflow-y-auto shadow-2xl border-t border-gray-700 animate-slideUp">
                  {/* Handle Bar */}
                  <div className="flex justify-center mb-4">
                    <div className="w-12 h-1 bg-gray-600 rounded-full"></div>
                  </div>

                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2">
                      <Flame className="w-6 h-6 text-orange-500" />
                      <h3 className="text-xl font-bold">Most Interested</h3>
                    </div>
                    <select
                      value={timeFilter}
                      onChange={(e) => setTimeFilter(e.target.value)}
                      className="bg-gray-800/50 border border-gray-700 rounded-lg px-3 py-1.5 text-sm cursor-pointer hover:bg-gray-800 transition-colors focus:outline-none focus:border-purple-500"
                    >
                      <option>This Month</option>
                      <option>This Week</option>
                      <option>Today</option>
                    </select>
                  </div>

                  <div className="space-y-3">
                    {mostInterested.map((item) => (
                      <InterestCard key={item.rank} item={item} />
                    ))}
                  </div>

                  <div className="mt-6 pt-6 border-t border-gray-800/50">
                    <div className="flex items-center justify-center gap-2 text-sm text-gray-400">
                      <TrendingUp className="w-4 h-4 text-orange-500" />
                      <span>Updated hourly</span>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Custom Styles */}
      <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes slideUp {
          from {
            transform: translateY(100%);
          }
          to {
            transform: translateY(0);
          }
        }

        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }

        .animate-slideUp {
          animation: slideUp 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}
