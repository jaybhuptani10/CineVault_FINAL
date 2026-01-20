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
    (state) => state.social,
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
      <div className="flex items-center justify-center py-24">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin"></div>
          <Loader className="absolute inset-0 m-auto w-6 h-6 text-purple-500" />
        </div>
      </div>
    );
  }

  // Ensure feed is an array
  const feedArray = Array.isArray(feed) ? feed : [];

  if (feedArray.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center px-4">
        <div className="relative mb-6 group">
          <div className="absolute inset-0 bg-gradient-to-r from-red-600 to-rose-600 blur-2xl opacity-20 group-hover:opacity-40 transition-opacity duration-500"></div>
          <div className="relative w-20 h-20 bg-gray-900/80 backdrop-blur-xl border border-white/5 rounded-2xl flex items-center justify-center transform group-hover:rotate-6 transition-all duration-500">
            <Users className="w-8 h-8 text-red-400" />
          </div>
          <div className="absolute -top-3 -right-3 w-10 h-10 bg-gray-800/80 backdrop-blur-xl border border-white/5 rounded-xl flex items-center justify-center transform group-hover:-rotate-12 transition-all duration-500 delay-100">
            <Star className="w-5 h-5 text-yellow-400" />
          </div>
        </div>
        <h3 className="text-2xl font-bold text-white mb-2">
          Your Feed is Quiet
        </h3>
        <p className="text-gray-400 max-w-md mx-auto text-base leading-relaxed">
          Follow your friends to see what movies they're discovering!
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-5 max-w-4xl mx-auto">
      {feedArray.map((activity, index) => (
        <div
          key={activity.id || index}
          className="group relative bg-gray-900/30 backdrop-blur-md border border-white/5 rounded-2xl p-5 hover:bg-gray-900/50 transition-all duration-300 hover:shadow-xl hover:shadow-red-900/10 hover:border-red-500/20"
        >
          <div className="flex gap-4">
            {/* User Avatar */}
            <div
              onClick={() => handleUserClick(activity.userId)}
              className="flex-shrink-0 cursor-pointer"
            >
              <div className="relative">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-500 to-rose-500 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-red-500/20 group-hover:scale-105 transition-transform duration-300">
                  {activity.userName?.charAt(0).toUpperCase() || "U"}
                </div>
                <div className="absolute -bottom-1 -right-1 bg-gray-900 rounded-full p-1 border border-gray-800">
                  {getActivityIcon(activity.type)}
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0 pt-1">
              {/* Header */}
              <div className="flex items-center justify-between mb-2">
                <div className="flex flex-wrap items-center gap-2 text-base">
                  <span
                    onClick={() => handleUserClick(activity.userId)}
                    className="font-bold text-white hover:text-red-400 cursor-pointer transition-colors"
                  >
                    {activity.userName}
                  </span>
                  <span className="text-gray-400 font-medium">
                    {getActivityText(activity)}
                  </span>
                </div>
                <span className="text-sm text-gray-500 whitespace-nowrap font-medium">
                  {activity.timestamp
                    ? formatDistanceToNow(new Date(activity.timestamp), {
                        addSuffix: true,
                      })
                    : "Just now"}
                </span>
              </div>

              {/* Enhanced Movie Card */}
              {activity.movieId && (
                <div
                  onClick={() => handleMovieClick(activity.movieId)}
                  className="mt-3 flex gap-3 p-3 bg-black/30 rounded-xl border border-white/5 cursor-pointer group/card hover:border-white/10 transition-all"
                >
                  {/* Poster */}
                  {activity.moviePoster ? (
                    <div className="relative w-20 aspect-[2/3] rounded-lg overflow-hidden shadow-lg">
                      <img
                        src={activity.moviePoster}
                        alt={activity.movieTitle}
                        className="w-full h-full object-cover group-hover/card:scale-110 transition-transform duration-500"
                      />
                    </div>
                  ) : (
                    <div className="w-20 aspect-[2/3] bg-gray-800 rounded-lg flex items-center justify-center">
                      <List className="w-8 h-8 text-gray-600" />
                    </div>
                  )}

                  {/* Movie Info */}
                  <div className="flex-1 min-w-0">
                    <h4 className="text-lg font-bold text-white mb-1 group-hover/card:text-red-400 transition-colors truncate">
                      {activity.movieTitle}
                    </h4>

                    {activity.review && (
                      <div className="relative pl-3 mt-2 border-l-2 border-red-500/30">
                        <p className="text-gray-300 italic line-clamp-2 text-sm leading-relaxed">
                          "{activity.review}"
                        </p>
                      </div>
                    )}

                    {activity.rating && (
                      <div className="flex items-center gap-1.5 mt-2">
                        <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                        <span className="font-bold text-white">
                          {activity.rating}
                        </span>
                        <span className="text-gray-500 text-sm">/ 10</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ActivityFeed;
