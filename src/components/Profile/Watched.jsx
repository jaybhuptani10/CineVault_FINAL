import React, { useState } from "react";
import { Film, Star, Calendar, Clock, Trash2, Eye, Heart } from "lucide-react";

const Watched = ({
  filmTabs,
  activeFilmTab,
  setActiveFilmTab,
  movies = [],
}) => {
  const [hoveredMovie, setHoveredMovie] = useState(null);

  // Filter movies based on active tab
  const filteredMovies =
    activeFilmTab === "all"
      ? movies
      : movies.filter((movie) => movie.rating === activeFilmTab);

  // Get rating display info
  const getRatingInfo = (rating) => {
    const ratingMap = {
      perfection: { stars: 5, label: "Perfection", color: "text-yellow-400" },
      "go-for-it": { stars: 4, label: "Go For It", color: "text-green-400" },
      "time-pass": { stars: 3, label: "Time Pass", color: "text-blue-400" },
      skip: { stars: 2, label: "Skip", color: "text-gray-400" },
    };
    return (
      ratingMap[rating] || {
        stars: 0,
        label: "Unrated",
        color: "text-gray-500",
      }
    );
  };

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="overflow-x-auto">
        <div className="flex gap-2 min-w-max">
          {filmTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveFilmTab(tab.id)}
              className={`px-5 py-2.5 rounded-xl font-medium transition-all duration-300 flex items-center gap-2 ${
                activeFilmTab === tab.id
                  ? "bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg scale-105"
                  : "bg-gray-800/50 text-gray-400 hover:text-white hover:bg-gray-700/50 hover:scale-105"
              }`}
            >
              {tab.icon && <tab.icon size={16} />}
              {tab.label}
              <span className="text-xs opacity-70">({tab.count})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Movies Grid/List */}
      {filteredMovies.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 px-4">
          <div className="w-24 h-24 bg-gray-800/50 rounded-full flex items-center justify-center mb-4">
            <Film size={48} className="text-gray-600" />
          </div>
          <h3 className="text-xl font-semibold text-gray-400 mb-2">
            No movies found
          </h3>
          <p className="text-gray-500 text-center">
            {activeFilmTab === "all"
              ? "Start watching movies to see them here!"
              : `No movies rated as "${
                  filmTabs.find((t) => t.id === activeFilmTab)?.label
                }" yet.`}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {filteredMovies.map((movie, idx) => {
            const ratingInfo = getRatingInfo(movie.rating);

            return (
              <div
                key={movie.movieId}
                className="group relative animate-slideInUp"
                style={{ animationDelay: `${idx * 0.05}s` }}
                onMouseEnter={() => setHoveredMovie(movie.movieId)}
                onMouseLeave={() => setHoveredMovie(null)}
              >
                {/* Movie Poster */}
                <div className="relative aspect-[2/3] rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 group-hover:scale-105">
                  <img
                    src={movie.poster}
                    alt={movie.title}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />

                  {/* Favorite Badge */}
                  {movie.isFavourite && (
                    <div className="absolute top-2 right-2 bg-red-500/90 backdrop-blur-sm rounded-full p-2 shadow-lg">
                      <Heart size={16} fill="white" className="text-white" />
                    </div>
                  )}

                  {/* Overlay on Hover */}
                  <div
                    className={`absolute inset-0 bg-gradient-to-t from-black via-black/80 to-transparent transition-opacity duration-300 ${
                      hoveredMovie === movie.movieId
                        ? "opacity-100"
                        : "opacity-0"
                    }`}
                  >
                    <div className="absolute inset-0 p-4 flex flex-col justify-between">
                      {/* Top Actions */}
                      <div className="flex justify-end gap-2">
                        <button className="p-2 bg-white/20 backdrop-blur-sm rounded-full hover:bg-white/30 transition-all">
                          <Eye size={16} className="text-white" />
                        </button>
                        <button className="p-2 bg-red-500/80 backdrop-blur-sm rounded-full hover:bg-red-600 transition-all">
                          <Trash2 size={16} className="text-white" />
                        </button>
                      </div>

                      {/* Bottom Info */}
                      <div>
                        <h3 className="font-bold text-sm mb-1 text-white line-clamp-2">
                          {movie.title}
                        </h3>

                        <div className="flex items-center gap-2 text-xs text-gray-300 mb-2">
                          <Calendar size={12} />
                          <span>{movie.releaseYear}</span>
                          {movie.runtime && (
                            <>
                              <span>•</span>
                              <Clock size={12} />
                              <span>{movie.runtime}m</span>
                            </>
                          )}
                        </div>

                        {/* Rating Stars */}
                        <div className="flex items-center gap-1">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              size={12}
                              className={
                                i < ratingInfo.stars
                                  ? ratingInfo.color
                                  : "text-gray-600"
                              }
                              fill={
                                i < ratingInfo.stars ? "currentColor" : "none"
                              }
                            />
                          ))}
                        </div>

                        {/* Watched Date */}
                        <p className="text-xs text-gray-400 mt-2">
                          Watched: {formatDate(movie.watchedAt)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Movie Info Below Poster (Always Visible) */}
                <div className="mt-2 px-1">
                  <h4 className="font-medium text-sm text-white line-clamp-1 mb-1">
                    {movie.title}
                  </h4>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-400">
                      {movie.releaseYear}
                    </span>
                    <div className="flex items-center gap-1">
                      <Star
                        size={12}
                        className={ratingInfo.color}
                        fill="currentColor"
                      />
                      <span className="text-xs font-medium">
                        {ratingInfo.stars}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Movies Count */}
      {filteredMovies.length > 0 && (
        <div className="text-center py-4 text-gray-400 text-sm">
          Showing {filteredMovies.length}{" "}
          {filteredMovies.length === 1 ? "movie" : "movies"}
        </div>
      )}

      <style>{`
        @keyframes slideInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-slideInUp {
          animation: slideInUp 0.6s ease-out forwards;
        }
        .line-clamp-1 {
          display: -webkit-box;
          -webkit-line-clamp: 1;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </div>
  );
};

export default Watched;
