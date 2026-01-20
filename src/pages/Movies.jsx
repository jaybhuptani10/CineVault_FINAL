import React, { useState } from "react";
import { Calendar, Film, Tv, Clock, Star } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  useGetNowPlayingMoviesQuery,
  useGetUpcomingMoviesQuery,
  useGetTopRatedMoviesQuery,
} from "../store/MovieDetailSlice";

const Movies = () => {
  const navigate = useNavigate();
  const [activeFilter, setActiveFilter] = useState("today");
  const [activeCategory, setActiveCategory] = useState("all");

  // Fetch all categories of movies
  const { data: nowPlayingMovies } = useGetNowPlayingMoviesQuery();
  const { data: upcomingMovies } = useGetUpcomingMoviesQuery();
  const { data: topRatedMovies } = useGetTopRatedMoviesQuery();

  // Get current date info
  const today = new Date();
  const dayOfWeek = today
    .toLocaleDateString("en-US", { weekday: "short" })
    .toUpperCase();
  const dayOfMonth = today.getDate();

  const filters = [
    { id: "today", label: "Today", icon: Calendar },
    { id: "upcoming", label: "Upcoming", icon: Clock },
    { id: "announced", label: "Top Rated", icon: Star },
  ];

  const categories = [
    { id: "all", label: "All" },
    { id: "movies", label: "Movies" },
    { id: "shows", label: "Shows" },
  ];

  // Determine which movies to display based on active filter
  let movies = [];
  if (activeFilter === "today") {
    movies = nowPlayingMovies?.results || [];
  } else if (activeFilter === "upcoming") {
    movies = upcomingMovies?.results || [];
  } else if (activeFilter === "announced") {
    movies = topRatedMovies?.results || [];
  }

  const handleMovieClick = (movieId) => {
    navigate(`/movie/${movieId}`);
  };

  return (
    <>
      <style>{`
        @keyframes blob {
          0%, 100% {
            transform: translate(0, 0) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;  /* IE and Edge */
          scrollbar-width: none;  /* Firefox */
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;  /* IE and Edge */
          scrollbar-width: none;  /* Firefox */
        }
      `}</style>

      <div
        className="min-h-screen py-20 text-white relative overflow-hidden"
        style={{
          background:
            "linear-gradient(135deg, #0a0a0a 0%, #1a0505 50%, #0a0a0a 100%)",
        }}
      >
        {/* Background Ambience */}
        <div className="fixed inset-0 z-0 pointer-events-none">
          <div className="absolute top-0 -left-1/4 w-1/2 h-1/2 bg-red-900/10 rounded-full blur-[120px] animate-blob"></div>
          <div className="absolute bottom-0 -right-1/4 w-1/2 h-1/2 bg-rose-900/10 rounded-full blur-[120px] animate-blob animation-delay-2000"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1/2 h-1/2 bg-red-950/5 rounded-full blur-[120px] animate-blob animation-delay-4000"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Sidebar (Desktop) / Top Bar (Mobile) */}
            <div className="w-full lg:w-72 flex-shrink-0">
              <div className="lg:sticky lg:top-20 space-y-3 overflow-x-auto pb-4 lg:pb-0 flex lg:block gap-3 no-scrollbar">
                {filters.map((filter) => {
                  const Icon = filter.icon;
                  const isActive = activeFilter === filter.id;
                  const isToday = filter.id === "today";

                  return (
                    <button
                      key={filter.id}
                      onClick={() => setActiveFilter(filter.id)}
                      className={`flex-shrink-0 lg:w-full flex items-center gap-3 px-5 py-3.5 rounded-xl font-semibold text-sm transition-all duration-300 ${
                        isActive
                          ? "bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-lg shadow-red-900/30"
                          : "bg-gray-900/40 text-gray-400 hover:bg-gray-900/60 hover:text-white border border-white/5"
                      }`}
                    >
                      {isToday && isActive ? (
                        <div className="flex flex-col items-center justify-center w-10 h-10 bg-white/10 rounded-lg">
                          <span className="text-[10px] font-bold leading-none">
                            {dayOfWeek}
                          </span>
                          <span className="text-lg font-bold leading-none mt-0.5">
                            {dayOfMonth}
                          </span>
                        </div>
                      ) : (
                        <Icon className="w-5 h-5" />
                      )}
                      <span className="whitespace-nowrap">{filter.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 min-w-0">
              {/* Header with Categories */}
              <div className="flex items-center gap-4 mb-8 overflow-x-auto pb-2 scrollbar-hide">
                {categories.map((category) => {
                  const isActive = activeCategory === category.id;
                  return (
                    <button
                      key={category.id}
                      onClick={() => setActiveCategory(category.id)}
                      className={`px-5 py-2 rounded-lg font-semibold text-sm transition-all duration-300 whitespace-nowrap ${
                        isActive
                          ? "bg-white/10 text-white"
                          : "text-gray-400 hover:text-white hover:bg-white/5"
                      }`}
                    >
                      {category.label}
                    </button>
                  );
                })}
              </div>

              {/* Movies Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                {movies.map((movie) => (
                  <div
                    key={movie.id}
                    onClick={() => handleMovieClick(movie.id)}
                    className="group cursor-pointer"
                  >
                    {/* Movie Poster */}
                    <div className="relative aspect-[2/3] rounded-xl overflow-hidden mb-3 bg-gray-900/50 shadow-2xl">
                      <img
                        src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                        alt={movie.title}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />

                      {/* Overlay on Hover */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <div className="absolute bottom-0 left-0 right-0 p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                            <span className="text-sm font-bold text-white">
                              {movie.vote_average?.toFixed(1)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Release Date Badge */}
                      <div className="absolute top-2 right-2 bg-black/80 backdrop-blur-sm px-2 py-1 rounded-md">
                        <span className="text-xs font-semibold text-white">
                          {movie.release_date?.split("-")[0] || "N/A"}
                        </span>
                      </div>
                    </div>

                    {/* Movie Info */}
                    <div>
                      <h3 className="font-bold text-white text-sm mb-1 line-clamp-1 group-hover:text-red-400 transition-colors">
                        {movie.title}
                      </h3>
                      <p className="text-xs text-gray-400">
                        {movie.release_date
                          ? `In Theaters • ${movie.release_date}`
                          : "Release date N/A"}
                      </p>
                    </div>
                  </div>
                ))}

                {movies.length === 0 && (
                  <div className="col-span-full h-64 flex flex-col items-center justify-center text-gray-500">
                    <Film className="w-12 h-12 mb-4 opacity-50" />
                    <p>No movies found for this category</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Movies;
