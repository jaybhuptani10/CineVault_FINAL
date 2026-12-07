import React from "react";
import { Star, Film } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { titlePath } from "../../utils/media";

const RecentActivity = ({ recentActivity = [] }) => {
  const navigate = useNavigate();

  if (recentActivity.length === 0) {
    return (
      <div className="bg-[#1a1a1a] rounded-2xl border border-gray-800 p-16 text-center">
        <Star className="w-16 h-16 text-gray-600 mx-auto mb-4" />
        <p className="text-gray-400 text-lg font-medium cursor-default">
          No reviews yet
        </p>
        <p className="text-gray-500 text-sm mt-2 cursor-default">
          Start reviewing movies to see them here
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {recentActivity.map((activity, idx) => {
        // Handle different activity data structures
        const movieData =
          activity.details || activity.movie || activity.movieDetails || {};
        const movieId = movieData.movieId || movieData.id || activity.movieId;
        const poster =
          movieData.poster ||
          movieData.poster_path ||
          (movieData.poster_path
            ? `https://image.tmdb.org/t/p/w500${movieData.poster_path}`
            : null);
        const title =
          movieData.title ||
          movieData.name ||
          activity.movieTitle ||
          movieData.movieTitle ||
          "Movie";
        const action = activity.action || activity.type || "Activity";

        return (
          <div
            key={idx}
            className="bg-[#1a1a1a] rounded-2xl border border-gray-800 p-4 hover:border-gray-700 transition-all"
          >
            <div className="flex gap-4">
              {poster && (
                <div
                  onClick={() => navigate(titlePath(movieId))}
                  className="flex-shrink-0 cursor-pointer"
                >
                  <img
                    src={poster}
                    alt={title}
                    className="w-20 h-30 object-cover rounded-lg hover:scale-105 transition-transform"
                    onError={(e) => {
                      e.target.style.display = "none";
                    }}
                  />
                </div>
              )}
              <div className="flex-1">
                <h3
                  onClick={() => navigate(titlePath(movieId))}
                  className="text-lg font-bold mb-1 hover:text-purple-400 cursor-pointer transition-colors"
                >
                  {title}
                </h3>
                <p className="text-sm text-gray-400 mb-2 cursor-default">
                  {action === "MOVIE_WATCHED"
                    ? "Watched"
                    : action === "MOVIE_FAVOURITED"
                    ? "Added to Favorites"
                    : action === "MOVIE_REVIEWED"
                    ? "Reviewed"
                    : action === "MOVIE_RATED"
                    ? "Rated"
                    : action}
                </p>
                {(activity.review ||
                  activity.details?.review ||
                  activity.details?.reviewSnippet) && (
                  <p className="text-gray-300 text-sm mb-3 cursor-default">
                    {activity.review ||
                      activity.details?.review ||
                      activity.details?.reviewSnippet}
                  </p>
                )}
                {(activity.rating || activity.details?.rating) && (
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-xs font-semibold mb-2 cursor-default ${
                      (activity.rating || activity.details?.rating) ===
                      "perfection"
                        ? "bg-purple-600 text-white"
                        : (activity.rating || activity.details?.rating) ===
                          "go-for-it"
                        ? "bg-green-600 text-white"
                        : (activity.rating || activity.details?.rating) ===
                            "time-pass" ||
                          (activity.rating || activity.details?.rating) ===
                            "timepass"
                        ? "bg-yellow-600 text-white"
                        : "bg-red-600 text-white"
                    }`}
                  >
                    {(activity.rating || activity.details?.rating) ===
                    "perfection"
                      ? "Perfection"
                      : (activity.rating || activity.details?.rating) ===
                        "go-for-it"
                      ? "Go For It"
                      : (activity.rating || activity.details?.rating) ===
                          "time-pass" ||
                        (activity.rating || activity.details?.rating) ===
                          "timepass"
                      ? "Timepass"
                      : "Skip"}
                  </span>
                )}
                <div className="flex items-center gap-4 text-gray-400 text-sm cursor-default">
                  <span>
                    {new Date(
                      activity.timestamp || activity.createdAt || Date.now()
                    ).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default RecentActivity;
