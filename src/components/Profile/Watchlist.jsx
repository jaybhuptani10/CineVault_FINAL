import React from "react";
import { Eye, Clock } from "lucide-react";
import { Link } from "react-router-dom";
import { titlePath } from "../../utils/media";

const Watchlist = ({ watchlist = [] }) => {
  // Filter for watchlist items
  const items = (watchlist || []).filter((r) => {
    const t = (r?.type || r?.eventType || "").toString().toLowerCase();
    return (
      t === "movie_added_watchlist" ||
      t === "movie-added-watchlist" ||
      t === "movie added watchlist" ||
      t === "watchlist_added" ||
      t.includes("watchlist")
    );
  });

  // Get time ago string
  const getTimeAgo = (iso) => {
    try {
      const date = new Date(iso);
      const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
      const intervals = [
        [31536000, "year"],
        [2592000, "month"],
        [604800, "week"],
        [86400, "day"],
        [3600, "hour"],
        [60, "minute"],
      ];
      for (const [sec, name] of intervals) {
        const val = Math.floor(seconds / sec);
        if (val >= 1) return `${val} ${name}${val > 1 ? "s" : ""} ago`;
      }
      return "just now";
    } catch (e) {
      return "just now";
    }
  };

  return (
    <div className="bg-gradient-to-br from-gray-800/90 to-gray-900/90 backdrop-blur-xl rounded-2xl p-6 border border-gray-700/50 shadow-xl">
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
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>

      {/* Header */}
      <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
        <div className="p-2 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-lg">
          <Eye className="text-white" size={20} />
        </div>
        Watchlist
      </h3>

      {/* Watchlist Grid */}
      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-gray-500">
          <Eye size={48} className="mb-3 opacity-30" />
          <p className="text-center">Your watchlist is empty</p>
          <p className="text-xs text-gray-600 mt-1">
            Add movies to watch them later
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 mb-4">
            {items.slice(0, 4).map((item, index) => {
              const key =
                item.PK ?? item.SK ?? item.movieId ?? item.id ?? index;
              const movieId = item.movieId || item.id || item.movie_id;
              const poster =
                item.poster ||
                (item.poster_path
                  ? `https://image.tmdb.org/t/p/w500${item.poster_path}`
                  : null);
              const title = item.title || item.movieTitle || "Untitled";
              const timeAgo = getTimeAgo(
                item.timestamp || item.time || item.createdAt || item.addedAt,
              );

              return (
                <Link
                  key={key}
                  to={titlePath(movieId)}
                  className="group relative aspect-[2/3] rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-105 animate-slideInUp"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  {/* Poster Image */}
                  {poster ? (
                    <img
                      src={poster}
                      alt={title}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center">
                      <Eye size={32} className="text-gray-600" />
                    </div>
                  )}

                  {/* Time Badge */}
                  <div className="absolute top-2 left-2 bg-black/80 backdrop-blur-sm px-2 py-1 rounded-lg text-xs font-medium text-white flex items-center gap-1 shadow-lg">
                    <Clock size={10} />
                    {timeAgo}
                  </div>

                  {/* Overlay on Hover */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="absolute bottom-0 left-0 right-0 p-3">
                      <h4 className="text-white font-semibold text-sm line-clamp-2 mb-1">
                        {title}
                      </h4>
                      {item.releaseYear && (
                        <p className="text-gray-300 text-xs">
                          {item.releaseYear}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Title Below (Always Visible) */}
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-2">
                    <p className="text-white text-xs font-medium line-clamp-2">
                      {title}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* View All Button */}
          {/* <button className="w-full py-2.5 bg-gradient-to-r from-gray-700/50 to-gray-800/50 hover:from-gray-600/50 hover:to-gray-700/50 rounded-xl text-sm font-medium transition-all duration-300 border border-gray-600/50 hover:border-gray-500 hover:scale-[1.02] flex items-center justify-center gap-2">
            View All
            {items.length > 4 && (
              <span className="text-xs opacity-70">({items.length})</span>
            )}
          </button> */}
        </>
      )}
    </div>
  );
};

export default Watchlist;
