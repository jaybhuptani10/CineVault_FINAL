import React from "react";
import { Star, TrendingUp, Film, Eye, Plus, Clock } from "lucide-react";

const RecentActivity = ({ recentActivity = [] }) => {
  // Get icon and color based on activity type
  const getActivityStyle = (type) => {
    const styles = {
      MOVIE_WATCHED: {
        icon: Eye,
        gradient: "from-purple-600 to-pink-600",
        text: "Watched",
        bgGradient: "from-purple-500/20 to-pink-500/20",
      },
      MOVIE_ADDED_WATCHLIST: {
        icon: Plus,
        gradient: "from-blue-600 to-cyan-600",
        text: "Added to watchlist",
        bgGradient: "from-blue-500/20 to-cyan-500/20",
      },
      MOVIE_RATED: {
        icon: Star,
        gradient: "from-yellow-600 to-orange-600",
        text: "Rated",
        bgGradient: "from-yellow-500/20 to-orange-500/20",
      },
      MOVIE_REVIEWED: {
        icon: Film,
        gradient: "from-green-600 to-emerald-600",
        text: "Reviewed",
        bgGradient: "from-green-500/20 to-emerald-500/20",
      },
    };
    return styles[type] || styles.MOVIE_WATCHED;
  };

  // Format timestamp to relative time
  const getTimeAgo = (timestamp) => {
    const now = new Date();
    const activityDate = new Date(timestamp);
    const seconds = Math.floor((now - activityDate) / 1000);

    const intervals = {
      year: 31536000,
      month: 2592000,
      week: 604800,
      day: 86400,
      hour: 3600,
      minute: 60,
    };

    for (const [unit, secondsInUnit] of Object.entries(intervals)) {
      const interval = Math.floor(seconds / secondsInUnit);
      if (interval >= 1) {
        return `${interval} ${unit}${interval > 1 ? "s" : ""} ago`;
      }
    }
    return "just now";
  };

  // Format full date
  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (recentActivity.length === 0) {
    return (
      <div className="bg-gradient-to-br from-gray-800/90 to-gray-900/90 backdrop-blur-xl rounded-2xl p-6 border border-gray-700/50 shadow-xl">
        <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <div className="p-2 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg">
            <TrendingUp className="text-white" />
          </div>
          Recent Activity
        </h2>
        <div className="flex flex-col items-center justify-center py-12 text-gray-500">
          <Clock size={48} className="mb-3 opacity-50" />
          <p>No recent activity yet</p>
        </div>
      </div>
    );
  }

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
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-5px); }
        }
        .animate-slideInUp {
          animation: slideInUp 0.6s ease-out forwards;
        }
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
      `}</style>

      <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
        <div className="p-2 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg">
          <TrendingUp className="text-white" />
        </div>
        Recent Activity
      </h2>

      <div className="space-y-3">
        {recentActivity.map((activity, idx) => {
          const style = getActivityStyle(activity.type);
          const Icon = style.icon;
          const timeAgo = getTimeAgo(activity.timestamp || activity.watchedAt);

          return (
            <div
              key={activity.SK || idx}
              className="group relative overflow-hidden rounded-xl border border-gray-700/30 hover:border-gray-600/50 transition-all duration-300 hover:scale-[1.02] animate-slideInUp"
              style={{ animationDelay: `${idx * 0.1}s` }}
            >
              {/* Background gradient */}
              <div
                className={`absolute inset-0 bg-gradient-to-r ${style.bgGradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
              ></div>

              <div className="relative flex items-center gap-4 p-4 bg-gradient-to-r from-gray-800/50 to-gray-800/30">
                {/* Icon */}
                <div
                  className={`w-12 h-12 bg-gradient-to-br ${style.gradient} rounded-lg flex items-center justify-center shadow-lg flex-shrink-0 animate-float`}
                  style={{ animationDelay: `${idx * 0.2}s` }}
                >
                  <Icon size={20} className="text-white" />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-white truncate mb-1">
                    {activity.details?.title || activity.title}
                  </p>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-gray-400">{style.text}</span>
                    {activity.type === "MOVIE_REVIEWED" ? (
                      <>
                        <span className="text-gray-600">•</span>
                        <div className="flex items-center gap-1 text-yellow-400">
                          <span className="text-xs font-semibold">
                            {activity.reviewSnippet}
                          </span>
                        </div>
                      </>
                    ) : (
                      <>
                        <span className="text-gray-600">•</span>
                        <div className="flex items-center gap-1 text-yellow-400">
                          <span className="text-xs font-semibold">
                            {activity.details?.rating || activity.rating}
                          </span>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Timestamp */}
                <div className="flex flex-col items-end text-right flex-shrink-0">
                  <p className="text-xs font-medium text-gray-400">{timeAgo}</p>
                  <p className="text-xs text-gray-600 mt-1 hidden sm:block">
                    {formatDate(activity.timestamp || activity.watchedAt)}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* View All Button */}
      {recentActivity.length > 5 && (
        <button className="w-full mt-4 py-2.5 bg-gradient-to-r from-gray-700/50 to-gray-800/50 hover:from-gray-600/50 hover:to-gray-700/50 rounded-xl text-sm font-medium transition-all duration-300 border border-gray-600/50 hover:border-gray-500">
          View All Activity
        </button>
      )}
    </div>
  );
};

export default RecentActivity;
