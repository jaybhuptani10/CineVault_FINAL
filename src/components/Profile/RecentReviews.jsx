import React from "react";
import { Star, MessageSquare, ThumbsUp, Calendar } from "lucide-react";
import { Link } from "react-router-dom";
import { titlePath } from "../../utils/media";

const RecentReviews = ({ reviews = [] }) => {
  // Filter for movie reviews
  const movieReviews = (reviews || []).filter((r) => {
    const t = (r?.type || r?.eventType || "").toString().toLowerCase();
    return (
      t === "movie_reviewed" ||
      t === "movie-reviewed" ||
      t === "movie reviewed" ||
      t.includes("review")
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

  // Get rating stars
  const getRatingStars = (rating) => {
    const ratingMap = {
      perfection: 5,
      "go-for-it": 4,
      "time-pass": 3,
      skip: 2,
    };
    return ratingMap[rating] || rating || 0;
  };

  return (
    <div className="bg-gradient-to-br from-gray-800/90 to-gray-900/90 backdrop-blur-xl rounded-2xl p-6 border border-gray-700/50 shadow-xl">
      <style>{`
        @keyframes slideInRight {
          from {
            opacity: 0;
            transform: translateX(20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        .animate-slideInRight {
          animation: slideInRight 0.6s ease-out forwards;
        }
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .line-clamp-3 {
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>

      {/* Header */}
      <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
        <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg">
          <Star className="text-white" size={20} />
        </div>
        Recent Reviews
      </h3>

      {/* Reviews List */}
      <div className="space-y-3">
        {movieReviews.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-gray-500">
            <MessageSquare size={48} className="mb-3 opacity-30" />
            <p className="text-center">No reviews yet</p>
            <p className="text-xs text-gray-600 mt-1">
              Share your thoughts on movies
            </p>
          </div>
        ) : (
          movieReviews.slice(0, 5).map((rev, idx) => {
            const movieId = rev.movieId || rev.id || rev.movie_id;
            const title = rev.title || rev.movieTitle || "Untitled";
            const review =
              rev.review || rev.reviewSnippet || rev.snippet || rev.text || "";
            const rating = getRatingStars(rev.rating);
            const timeAgo = getTimeAgo(
              rev.timestamp || rev.reviewedAt || rev.createdAt
            );

            return (
              <Link
                key={rev.PK ?? rev.SK ?? rev.movieId ?? idx}
                to={movieId ? titlePath(movieId) : "#"}
                className="block group"
              >
                <div
                  className="relative p-4 bg-gradient-to-r from-gray-800/50 to-gray-800/30 rounded-xl hover:from-gray-700/50 hover:to-gray-700/30 transition-all duration-300 cursor-pointer hover:scale-[1.02] border border-gray-700/30 hover:border-gray-600/50 animate-slideInRight overflow-hidden"
                  style={{ animationDelay: `${idx * 0.1}s` }}
                >
                  {/* Gradient accent on hover */}
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                  <div className="relative">
                    {/* Title and Rating */}
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <p className="font-semibold text-sm text-white line-clamp-1 flex-1">
                        {title}
                      </p>
                    </div>

                    {/* Review Text */}
                    {review && (
                      <p className="text-sm text-gray-300 mb-3 line-clamp-3 leading-relaxed">
                        {review}
                      </p>
                    )}

                    {/* Footer */}
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-3 text-gray-500">
                        <span className="flex items-center gap-1">
                          <Calendar size={12} />
                          {timeAgo}
                        </span>
                        {rev.likes !== undefined && (
                          <span className="flex items-center gap-1">
                            <ThumbsUp size={12} />
                            {rev.likes}
                          </span>
                        )}
                      </div>
                      <span className="text-purple-400 opacity-0 group-hover:opacity-100 transition-opacity">
                        Read more →
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })
        )}
      </div>

      {/* View All Button */}
      {movieReviews.length > 5 && (
        <button className="w-full mt-4 py-2.5 bg-gradient-to-r from-gray-700/50 to-gray-800/50 hover:from-gray-600/50 hover:to-gray-700/50 rounded-xl text-sm font-medium transition-all duration-300 border border-gray-600/50 hover:border-gray-500 hover:scale-[1.02] flex items-center justify-center gap-2">
          View All Reviews
          <span className="text-xs opacity-70">({movieReviews.length})</span>
        </button>
      )}
    </div>
  );
};

export default RecentReviews;
