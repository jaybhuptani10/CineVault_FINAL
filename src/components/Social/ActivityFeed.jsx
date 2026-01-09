import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getFeed } from "../../store/socialSlice";
import { Eye, Star, Heart, List, Loader, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";

const ActivityFeed = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { feed, feedLoading, lastFeedFetch } = useSelector(
    (state) => state.social
  );

  useEffect(() => {
    // Fetch feed if not loaded or stale (older than 2 minutes)
    const shouldFetch = !lastFeedFetch || Date.now() - lastFeedFetch > 120000;
    if (shouldFetch) {
      dispatch(getFeed());
    }
  }, [dispatch, lastFeedFetch]);

  const getActivityIcon = (activityType) => {
    switch (activityType) {
      case "watched":
        return <Eye className="w-4 h-4 text-emerald-400" />;
      case "rated":
        return <Star className="w-4 h-4 text-yellow-400" />;
      case "favorited":
        return <Heart className="w-4 h-4 text-red-400" />;
      case "list_created":
      case "list_added":
        return <List className="w-4 h-4 text-purple-400" />;
      case "friend_added":
        return <Users className="w-4 h-4 text-blue-400" />;
      default:
        return <Eye className="w-4 h-4 text-gray-400" />;
    }
  };

  const getActivityText = (activity) => {
    switch (activity.type) {
      case "watched":
        return "watched";
      case "rated":
        return `rated ${activity.rating}/10`;
      case "favorited":
        return "added to favorites";
      case "list_created":
        return `created list "${activity.listName}"`;
      case "list_added":
        return `added to list "${activity.listName}"`;
      case "friend_added":
        return `became friends with ${activity.friendName}`;
      default:
        return "interacted with";
    }
  };

  const handleMovieClick = (movieId) => {
    navigate(`/movie/${movieId}`);
  };

  const handleUserClick = (userId) => {
    navigate(`/profile/${userId}`);
  };

  if (feedLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader className="w-8 h-8 text-purple-500 animate-spin" />
      </div>
    );
  }

  // Ensure feed is an array
  const feedArray = Array.isArray(feed) ? feed : [];

  if (feedArray.length === 0) {
    return (
      <div className="text-center py-12">
        <Users className="w-16 h-16 text-gray-600 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-300 mb-2">
          No Activity Yet
        </h3>
        <p className="text-gray-400">
          Follow friends to see their movie activity here
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {feedArray.map((activity, index) => (
        <div
          key={activity.id || index}
          className="flex gap-4 p-4 bg-gray-800/30 border border-gray-700/50 rounded-xl hover:bg-gray-800/50 transition-all"
        >
          {/* User Avatar */}
          <div
            onClick={() => handleUserClick(activity.userId)}
            className="flex-shrink-0 cursor-pointer"
          >
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-lg">
              {activity.userName?.charAt(0).toUpperCase() || "U"}
            </div>
          </div>

          {/* Activity Content */}
          <div className="flex-1 min-w-0">
            {/* User Action */}
            <div className="flex items-center gap-2 mb-2">
              <span
                onClick={() => handleUserClick(activity.userId)}
                className="font-semibold text-white hover:text-purple-400 cursor-pointer transition-colors"
              >
                {activity.userName}
              </span>
              <span className="text-gray-400 text-sm flex items-center gap-1.5">
                {getActivityIcon(activity.type)}
                {getActivityText(activity)}
              </span>
            </div>

            {/* Movie Info (if applicable) */}
            {activity.movieId && (
              <div
                onClick={() => handleMovieClick(activity.movieId)}
                className="flex items-center gap-3 p-3 bg-gray-900/50 rounded-lg hover:bg-gray-900/70 cursor-pointer transition-colors"
              >
                {/* Movie Poster */}
                {activity.moviePoster && (
                  <img
                    src={activity.moviePoster}
                    alt={activity.movieTitle}
                    className="w-16 h-24 object-cover rounded-md"
                  />
                )}

                {/* Movie Details */}
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-white truncate">
                    {activity.movieTitle}
                  </h4>
                  {activity.review && (
                    <p className="text-sm text-gray-400 line-clamp-2 mt-1">
                      "{activity.review}"
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Timestamp */}
            <p className="text-xs text-gray-500 mt-2">
              {activity.timestamp
                ? formatDistanceToNow(new Date(activity.timestamp), {
                    addSuffix: true,
                  })
                : "Just now"}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ActivityFeed;
