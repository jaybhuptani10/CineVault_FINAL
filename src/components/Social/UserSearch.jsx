import React, { useState, useEffect, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Search, X, UserPlus, UserCheck, Loader } from "lucide-react";
import {
  searchUsers,
  clearSearchResults,
  followUser,
} from "../../store/socialSlice";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const UserSearch = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  const { searchResults, searchLoading, following } = useSelector(
    (state) => state.social
  );

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  // Trigger search when debounced query changes
  useEffect(() => {
    if (debouncedQuery.trim().length >= 2) {
      dispatch(searchUsers(debouncedQuery));
    } else {
      dispatch(clearSearchResults());
    }
  }, [debouncedQuery, dispatch]);

  const handleClearSearch = () => {
    setQuery("");
    dispatch(clearSearchResults());
  };

  const handleFollowUser = async (userId) => {
    try {
      await dispatch(followUser(userId)).unwrap();
      toast.success("Following user!");
    } catch {
      toast.error("Failed to follow user");
    }
  };

  const handleViewProfile = (userId) => {
    navigate(`/profile/${userId}`);
  };

  const isFollowing = useCallback(
    (userId) => {
      return (
        Array.isArray(following) && following.some((f) => f.userId === userId)
      );
    },
    [following]
  );

  return (
    <div className="w-full max-w-2xl mx-auto px-4 sm:px-0">
      {/* Search Input */}
      <div className="relative">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search users by name, username, or email..."
            className="w-full pl-12 pr-12 py-3.5 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:border-purple-500 focus:outline-none transition-colors text-sm sm:text-base"
          />
          {query && (
            <button
              onClick={handleClearSearch}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-700 rounded-full transition-colors"
            >
              <X className="w-4 h-4 text-gray-400" />
            </button>
          )}
        </div>
      </div>

      {/* Search Results */}
      {searchLoading ? (
        <div className="mt-4 flex items-center justify-center py-12">
          <Loader className="w-6 h-6 text-purple-500 animate-spin" />
        </div>
      ) : Array.isArray(searchResults) && searchResults.length > 0 ? (
        <div className="mt-4 space-y-2">
          {searchResults.map((user) => {
            const userId = user.id || user.userId;
            return (
              <div
                key={userId}
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 bg-gray-800/30 border border-gray-700/50 rounded-lg hover:bg-gray-800/50 transition-colors"
              >
                <div
                  onClick={() => handleViewProfile(userId)}
                  className="flex items-center gap-3 flex-1 cursor-pointer min-w-0"
                >
                  {/* Avatar */}
                  <div className="w-12 h-12 flex-shrink-0 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-lg">
                    {user.fullName?.charAt(0).toUpperCase() ||
                      user.username?.charAt(0).toUpperCase()}
                  </div>

                  {/* User Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-white truncate">
                      {user.fullName || user.username}
                    </h3>
                    <p className="text-sm text-gray-400 truncate">
                      @{user.username}
                    </p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                  {isFollowing(userId) ? (
                    <span className="px-4 py-2 bg-gray-700/50 text-gray-400 rounded-lg text-sm font-medium flex items-center gap-2 cursor-default">
                      <UserCheck className="w-4 h-4" />
                      Following
                    </span>
                  ) : (
                    <button
                      onClick={() => handleFollowUser(userId)}
                      className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
                    >
                      <UserPlus className="w-4 h-4" />
                      Follow
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : query.trim().length >= 2 ? (
        <div className="mt-4 text-center py-12 text-gray-400">
          <p>No users found</p>
        </div>
      ) : null}
    </div>
  );
};

export default UserSearch;
