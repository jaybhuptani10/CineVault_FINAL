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
    (state) => state.social,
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
    [following],
  );

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-0 scrollbar-hide">
      {/* Search Input */}
      <div className="relative mb-6 group">
        <div className="absolute -inset-1 bg-gradient-to-r from-red-600 to-rose-600 rounded-xl blur opacity-20 group-hover:opacity-30 transition duration-1000 group-hover:duration-200"></div>
        <div className="relative">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-red-400 transition-colors" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search users by name, username, or email..."
            className="w-full pl-14 pr-12 py-4 bg-gray-900/90 backdrop-blur-xl border border-white/5 rounded-xl text-white placeholder-gray-500 text-base focus:border-red-500/50 focus:ring-4 focus:ring-red-500/10 focus:outline-none transition-all shadow-xl"
          />
          {query && (
            <button
              onClick={handleClearSearch}
              className="absolute right-5 top-1/2 -translate-y-1/2 p-2 hover:bg-white/10 rounded-full transition-colors"
            >
              <X className="w-5 h-5 text-gray-400" />
            </button>
          )}
        </div>
      </div>

      {/* Search Results */}
      {searchLoading ? (
        <div className="mt-8 flex items-center justify-center">
          <div className="relative">
            <div className="w-10 h-10 border-4 border-red-500/30 border-t-red-500 rounded-full animate-spin"></div>
            <Loader className="absolute inset-0 m-auto w-5 h-5 text-purple-500" />
          </div>
        </div>
      ) : Array.isArray(searchResults) && searchResults.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {searchResults.map((user) => {
            const userId = user.id || user.userId;
            return (
              <div
                key={userId}
                className="group flex flex-col sm:flex-row items-center gap-4 p-4 bg-gray-900/30 backdrop-blur-md border border-white/5 rounded-2xl hover:bg-gray-900/50 hover:border-red-500/20 transition-all duration-300"
              >
                <div
                  onClick={() => handleViewProfile(userId)}
                  className="flex items-center gap-3 flex-1 cursor-pointer w-full"
                >
                  {/* Avatar */}
                  <div className="relative flex-shrink-0">
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-red-500 to-rose-500 flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-red-500/20 group-hover:scale-105 transition-transform duration-300">
                      {user.fullName?.charAt(0).toUpperCase() ||
                        user.username?.charAt(0).toUpperCase()}
                    </div>
                  </div>

                  {/* User Info */}
                  <div className="flex-1 min-w-0 text-center sm:text-left">
                    <h3 className="text-base font-bold text-white truncate group-hover:text-red-400 transition-colors">
                      {user.fullName || user.username}
                    </h3>
                    <p className="text-gray-400 truncate text-sm font-medium">
                      @{user.username}
                    </p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="w-full sm:w-auto">
                  {isFollowing(userId) ? (
                    <button className="w-full sm:w-auto px-5 py-2 bg-gray-800/50 text-gray-400 rounded-lg font-medium text-sm flex items-center justify-center gap-2 cursor-default border border-white/5">
                      <UserCheck className="w-4 h-4" />
                      Following
                    </button>
                  ) : (
                    <button
                      onClick={() => handleFollowUser(userId)}
                      className="w-full sm:w-auto px-5 py-2 bg-white text-black hover:bg-gray-200 rounded-lg font-bold text-sm transition-all flex items-center justify-center gap-2 transform active:scale-95"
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
        <div className="mt-12 text-center py-12">
          <div className="w-20 h-20 bg-gray-800/50 rounded-full flex items-center justify-center mx-auto mb-6">
            <Search className="w-10 h-10 text-gray-600" />
          </div>
          <p className="text-lg text-gray-400 font-medium">
            No users found for "{query}"
          </p>
          <p className="text-gray-500 mt-2">
            Try checking for typos or searching by username
          </p>
        </div>
      ) : (
        <div className="mt-12 text-center py-12">
          <div className="w-20 h-20 bg-gray-800/50 rounded-full flex items-center justify-center mx-auto mb-6">
            <Search className="w-10 h-10 text-gray-600" />
          </div>
          <p className="text-lg text-gray-400 font-medium">
            Search for friends
          </p>
          <p className="text-gray-500 mt-2">
            Find other movie lovers to follow
          </p>
        </div>
      )}
    </div>
  );
};

export default UserSearch;
