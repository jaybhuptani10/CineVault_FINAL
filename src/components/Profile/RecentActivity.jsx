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
        bgColor: "bg-purple-500/10",
        borderColor: "border-purple-500/20",
        iconBg: "bg-purple-500/15",
      },
      MOVIE_ADDED_WATCHLIST: {
        icon: Plus,
        gradient: "from-blue-600 to-cyan-600",
        text: "Added to watchlist",
        bgColor: "bg-blue-500/10",
        borderColor: "border-blue-500/20",
        iconBg: "bg-blue-500/15",
      },
      MOVIE_RATED: {
        icon: Star,
        gradient: "from-yellow-600 to-orange-600",
        text: "Rated",
        bgColor: "bg-yellow-500/10",
        borderColor: "border-yellow-500/20",
        iconBg: "bg-yellow-500/15",
      },
      MOVIE_REVIEWED: {
        icon: Film,
        gradient: "from-green-600 to-emerald-600",
        text: "Reviewed",
        bgColor: "bg-green-500/10",
        borderColor: "border-green-500/20",
        iconBg: "bg-green-500/15",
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
      <div className="bg-gray-900/50 backdrop-blur-sm rounded-2xl p-8 border border-gray-800/50">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8 pb-6 border-b border-gray-800/50">
          <div className="p-2.5 bg-blue-500/10 rounded-xl border border-blue-500/20">
            <TrendingUp size={24} className="text-blue-400" />
          </div>
          <div>
            <h2 className="text-2xl font-cinzel font-bold text-white">
              Recent Activity
            </h2>
            <p className="text-sm text-gray-500 font-montserrat mt-0.5">
              No activity yet
            </p>
          </div>
        </div>

        {/* Empty State */}
        <div className="flex flex-col items-center justify-center py-12 px-4">
          <div className="p-6 bg-gray-800/30 rounded-2xl border border-gray-800/50 mb-4">
            <TrendingUp size={48} className="text-gray-600" />
          </div>
          <h3 className="text-xl font-cinzel font-semibold text-gray-400 mb-2">
            No Activity Yet
          </h3>
          <p className="text-gray-500 font-montserrat text-center max-w-md text-sm">
            Start watching movies, adding reviews, and rating films to see your
            activity here.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-900/50 backdrop-blur-sm rounded-2xl p-8 border border-gray-800/50">
      {/* Header */}
      <div className="flex items-center justify-between mb-8 pb-6 border-b border-gray-800/50">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-500/10 rounded-xl border border-blue-500/20">
            <TrendingUp size={24} className="text-blue-400" />
          </div>
          <div>
            <h2 className="text-2xl font-cinzel font-bold text-white">
              Recent Activity
            </h2>
            <p className="text-sm text-gray-500 font-montserrat mt-0.5">
              Last {recentActivity.length}{" "}
              {recentActivity.length === 1 ? "activity" : "activities"}
            </p>
          </div>
        </div>
      </div>

      {/* Activity List */}
      <div className="space-y-3">
        {recentActivity.slice(0, 5).map((activity, idx) => {
          const style = getActivityStyle(activity.activityType);
          const Icon = style.icon;

          // Debug: log activity structure
          if (idx === 0) console.log("🎬 Activity data structure:", activity);

          // Try multiple possible field names for movie title
          const movieTitle =
            activity.movieTitle ||
            activity.title ||
            activity.details?.title ||
            activity.movie?.title ||
            "Unknown Movie";

          return (
            <div
              key={activity.activityId || idx}
              className="group relative bg-gray-800/30 hover:bg-gray-800/50 rounded-xl p-4 border border-gray-800/50 hover:border-gray-700/50 transition-all duration-300"
            >
              <div className="flex items-start gap-4">
                {/* Icon */}
                <div
                  className={`flex-shrink-0 p-3 ${style.iconBg} rounded-lg border ${style.borderColor}`}
                >
                  <Icon size={20} className="text-white" />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <h3 className="font-semibold text-base text-white font-cinzel line-clamp-1">
                      {movieTitle}
                    </h3>
                    <div className="flex items-center gap-1.5 text-xs text-gray-500 font-montserrat flex-shrink-0">
                      <Clock size={12} />
                      <span>{getTimeAgo(activity.timestamp)}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 flex-wrap">
                    <span
                      className={`text-sm font-medium bg-gradient-to-r ${style.gradient} bg-clip-text text-transparent font-montserrat`}
                    >
                      {style.text}
                    </span>

                    {activity.rating && (
                      <div className="flex items-center gap-1 px-2 py-0.5 bg-yellow-500/10 rounded-md border border-yellow-500/20">
                        <Star
                          size={12}
                          className="text-yellow-500"
                          fill="currentColor"
                        />
                        <span className="text-xs font-semibold text-yellow-500 font-montserrat">
                          {activity.rating}
                        </span>
                      </div>
                    )}

                    <span className="text-xs text-gray-600 font-montserrat">
                      {formatDate(activity.timestamp)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* View All Button */}
      {recentActivity.length > 5 && (
        <div className="mt-6 pt-6 border-t border-gray-800/50">
          <button className="w-full py-2.5 text-sm font-medium text-gray-400 hover:text-white font-montserrat transition-colors duration-300">
            View All Activity →
          </button>
        </div>
      )}
    </div>
  );
};

export default RecentActivity;
