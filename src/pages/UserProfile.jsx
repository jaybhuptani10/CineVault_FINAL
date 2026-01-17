import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { getUserProfile, followUser, unfollowUser } from "../store/socialSlice";
import {
  ArrowLeft,
  UserPlus,
  UserMinus,
  Lock,
  Film,
  Heart,
  Eye,
  Star,
  MessageSquare,
  MoreHorizontal,
  Calendar,
  Users,
  TrendingUp,
  List,
} from "lucide-react";
import { toast } from "react-toastify";

const UserProfile = () => {
  const { userId, username } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [activeTab, setActiveTab] = useState("films");
  const [activeFilter, setActiveFilter] = useState("all");

  const { viewedProfile, profileLoading } = useSelector(
    (state) => state.social
  );
  const { following } = useSelector((state) => state.social);
  const currentUser = useSelector((state) => state.auth.user);

  useEffect(() => {
    const identifier = userId || username;
    if (identifier) {
      dispatch(getUserProfile(identifier));
    }
  }, [userId, username, dispatch]);

  // Reset filter when changing tabs
  useEffect(() => {
    setActiveFilter("all");
  }, [activeTab]);

  const targetUserId = viewedProfile?.userId || userId;

  const isFollowing = following.some((f) => f.userId === targetUserId);
  const isOwnProfile =
    currentUser?._id === targetUserId || currentUser?.userId === targetUserId;

  const handleFollow = async () => {
    if (!targetUserId) return;
    try {
      if (isFollowing) {
        await dispatch(unfollowUser(targetUserId)).unwrap();
        toast.success("Unfollowed user");
      } else {
        await dispatch(followUser(targetUserId)).unwrap();
        toast.success("Following user!");
      }
    } catch {
      toast.error("Failed to update follow status");
    }
  };

  if (profileLoading) {
    return (
      <div className="min-h-screen bg-[#0f0f0f] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!viewedProfile) {
    return (
      <div className="min-h-screen bg-[#0f0f0f] flex items-center justify-center text-white">
        <div className="text-center bg-[#1a1a1a] rounded-2xl p-12 max-w-md border border-gray-800">
          <Lock className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Profile Not Available</h2>
          <p className="text-gray-400 mb-6">
            This profile is private or doesn't exist
          </p>
          <button
            onClick={() => navigate(-1)}
            className="px-6 py-3 bg-purple-600 hover:bg-purple-700 rounded-lg font-semibold transition-all"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: "films", label: "Films", icon: Film },
    { id: "reviews", label: "Reviews", icon: Star },
    { id: "collections", label: "Collections", icon: List },
  ];

  const ratingFilters = [
    { id: "all", label: "All" },
    { id: "skip", label: "Skip" },
    { id: "timepass", label: "Timepass" },
    { id: "go-for-it", label: "Go For It" },
    { id: "perfection", label: "Perfection" },
  ];

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-white pb-6">
      {/* Top Navigation */}
      <div className="border-b border-gray-800 bg-[#0f0f0f]/95 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">Back</span>
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-6">
          {/* Left Sidebar - Profile Card */}
          <div className="lg:col-span-1">
            <div className="bg-[#1a1a1a] rounded-2xl p-4 sm:p-6 border border-gray-800 lg:sticky lg:top-24">
              {/* Profile Picture */}
              <div className="flex justify-center mb-4">
                {viewedProfile.profilePic ? (
                  <img
                    src={viewedProfile.profilePic}
                    alt={viewedProfile.fullName || viewedProfile.username}
                    className="w-24 h-24 sm:w-32 sm:h-32 rounded-full object-cover border-4 border-gray-800"
                  />
                ) : (
                  <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-4xl sm:text-5xl border-4 border-gray-800">
                    {viewedProfile.fullName?.charAt(0).toUpperCase() ||
                      viewedProfile.username?.charAt(0).toUpperCase() ||
                      "U"}
                  </div>
                )}
              </div>

              {/* Name and Username */}
              <div className="text-center mb-4 sm:mb-6">
                <h2 className="text-lg sm:text-xl font-bold mb-1 break-words">
                  {viewedProfile.fullName || viewedProfile.username}
                </h2>
                <p className="text-gray-400 text-sm break-all">
                  @{viewedProfile.username}
                </p>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-4 sm:mb-6 text-center">
                <div>
                  <div className="text-xl sm:text-2xl font-bold">
                    {viewedProfile.moviesWatched || 0}
                  </div>
                  <div className="text-xs text-gray-400">Films</div>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-bold">
                    {viewedProfile.followersCount || 0}
                  </div>
                  <div className="text-xs text-gray-400">Followers</div>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-bold">
                    {viewedProfile.listsCount || 0}
                  </div>
                  <div className="text-xs text-gray-400">Lists</div>
                </div>
              </div>

              {/* Followers/Following - Mobile Optimized */}
              <div className="flex items-center justify-center gap-2 mb-4 sm:mb-6 text-xs sm:text-sm flex-wrap">
                <div className="flex items-center gap-1">
                  <Users className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400" />
                  <span className="font-semibold">
                    {viewedProfile.followersCount || 0}
                  </span>
                  <span className="text-gray-400">Followers</span>
                </div>
                <span className="text-gray-600">•</span>
                <div className="flex items-center gap-1">
                  <span className="font-semibold">
                    {viewedProfile.followingCount || 0}
                  </span>
                  <span className="text-gray-400">Following</span>
                </div>
              </div>

              {/* Action Button */}
              {!isOwnProfile && (
                <button
                  onClick={handleFollow}
                  className={`w-full py-3 rounded-lg font-semibold transition-all text-sm sm:text-base ${
                    isFollowing
                      ? "bg-gray-700 hover:bg-gray-600 text-white"
                      : "bg-white text-black hover:bg-gray-200"
                  }`}
                >
                  {isFollowing ? (
                    <span className="flex items-center justify-center gap-2">
                      <UserMinus className="w-4 h-4" />
                      Unfollow
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      <UserPlus className="w-4 h-4" />
                      Follow
                    </span>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-3">
            {/* Tabs - Horizontal Scroll on Mobile */}
            <div className="bg-[#1a1a1a] rounded-2xl border border-gray-800 mb-4 sm:mb-6 overflow-hidden">
              <div className="flex items-center gap-2 p-2 overflow-x-auto scrollbar-hide">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg font-medium transition-all whitespace-nowrap flex-shrink-0 text-sm sm:text-base ${
                        activeTab === tab.id
                          ? "bg-[#2a2a2a] text-white"
                          : "text-gray-400 hover:text-white hover:bg-[#222]"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="hidden sm:inline">{tab.label}</span>
                      <span className="sm:hidden">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Filter Pills - Horizontal Scroll on Mobile */}
            {(activeTab === "films" || activeTab === "reviews") && (
              <div className="flex items-center gap-2 mb-4 sm:mb-6 overflow-x-auto scrollbar-hide pb-2">
                {ratingFilters.map((filter) => (
                  <button
                    key={filter.id}
                    onClick={() => setActiveFilter(filter.id)}
                    className={`px-3 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all whitespace-nowrap flex-shrink-0 ${
                      activeFilter === filter.id
                        ? filter.id === "perfection"
                          ? "bg-purple-600 text-white"
                          : filter.id === "go-for-it"
                          ? "bg-green-600 text-white"
                          : filter.id === "timepass"
                          ? "bg-yellow-600 text-white"
                          : filter.id === "skip"
                          ? "bg-red-600 text-white"
                          : "bg-white text-black"
                        : "bg-[#1a1a1a] text-gray-400 hover:text-white border border-gray-800"
                    }`}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>
            )}

            {/* Content Feed */}
            <div className="space-y-4">
              {/* FILMS TAB */}
              {activeTab === "films" && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
                  {viewedProfile.movies && viewedProfile.movies.length > 0 ? (
                    (() => {
                      // Filter movies based on activeFilter
                      const filteredMovies =
                        activeFilter === "all"
                          ? viewedProfile.movies
                          : viewedProfile.movies.filter(
                              (movie) => movie.rating === activeFilter
                            );

                      return filteredMovies.length > 0 ? (
                        filteredMovies.map((movie) => (
                          <div
                            key={movie.id}
                            onClick={() => navigate(`/details/${movie.id}`)}
                            className="group cursor-pointer"
                          >
                            <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-gray-900 mb-2">
                              <img
                                src={movie.poster}
                                alt={movie.title}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                loading="lazy"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                                <div className="absolute bottom-0 left-0 right-0 p-2 sm:p-3">
                                  {movie.rating && (
                                    <span
                                      className={`inline-block px-2 py-1 rounded text-xs font-semibold ${
                                        movie.rating === "perfection"
                                          ? "bg-purple-600"
                                          : movie.rating === "go-for-it"
                                          ? "bg-green-600"
                                          : movie.rating === "timepass" ||
                                            movie.rating === "time-pass"
                                          ? "bg-yellow-600"
                                          : "bg-red-600"
                                      }`}
                                    >
                                      {movie.rating === "perfection"
                                        ? "Perfection"
                                        : movie.rating === "go-for-it"
                                        ? "Go For It"
                                        : movie.rating === "timepass" ||
                                          movie.rating === "time-pass"
                                        ? "Timepass"
                                        : "Skip"}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                            <h3 className="text-xs sm:text-sm font-medium truncate text-gray-300 group-hover:text-white transition-colors">
                              {movie.title}
                            </h3>
                            {movie.year && (
                              <p className="text-xs text-gray-500">
                                {movie.year}
                              </p>
                            )}
                          </div>
                        ))
                      ) : (
                        <div className="col-span-full bg-[#1a1a1a] rounded-2xl border border-gray-800 p-8 sm:p-16 text-center">
                          <Film className="w-12 h-12 sm:w-16 sm:h-16 text-gray-600 mx-auto mb-4" />
                          <p className="text-gray-400 text-base sm:text-lg font-medium">
                            No {activeFilter === "all" ? "" : activeFilter}{" "}
                            films yet.
                          </p>
                        </div>
                      );
                    })()
                  ) : (
                    <div className="col-span-full bg-[#1a1a1a] rounded-2xl border border-gray-800 p-8 sm:p-16 text-center">
                      <Film className="w-12 h-12 sm:w-16 sm:h-16 text-gray-600 mx-auto mb-4" />
                      <p className="text-gray-400 text-base sm:text-lg font-medium">
                        No films watched yet.
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* REVIEWS TAB */}
              {activeTab === "reviews" && (
                <>
                  {viewedProfile.recentMovies &&
                  viewedProfile.recentMovies.length > 0 ? (
                    viewedProfile.recentMovies.map((movie, idx) => (
                      <div
                        key={movie.id || idx}
                        className="bg-[#1a1a1a] rounded-2xl border border-gray-800 p-3 sm:p-4 hover:border-gray-700 transition-all group"
                      >
                        <div className="flex gap-3 sm:gap-4">
                          {/* Movie Poster */}
                          <div
                            onClick={() => navigate(`/details/${movie.id}`)}
                            className="flex-shrink-0 cursor-pointer"
                          >
                            <img
                              src={movie.poster}
                              alt={movie.title}
                              className="w-20 h-28 sm:w-24 sm:h-36 object-cover rounded-lg group-hover:scale-105 transition-transform"
                            />
                          </div>

                          {/* Movie Info */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between mb-2 gap-2">
                              <div className="flex-1 min-w-0">
                                <h3
                                  onClick={() =>
                                    navigate(`/details/${movie.id}`)
                                  }
                                  className="text-base sm:text-lg font-bold mb-1 hover:text-purple-400 cursor-pointer transition-colors line-clamp-2"
                                >
                                  {movie.title}
                                </h3>
                                <p className="text-xs sm:text-sm text-gray-400 mb-2">
                                  Movie • {movie.year || "2025"}
                                </p>
                              </div>

                              {/* Rating Badge */}
                              {movie.rating && (
                                <span
                                  className={`px-2 sm:px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap flex-shrink-0 ${
                                    movie.rating === "perfection"
                                      ? "bg-purple-600 text-white"
                                      : movie.rating === "go-for-it"
                                      ? "bg-green-600 text-white"
                                      : movie.rating === "timepass"
                                      ? "bg-yellow-600 text-white"
                                      : "bg-red-600 text-white"
                                  }`}
                                >
                                  {movie.rating === "perfection"
                                    ? "Perfection"
                                    : movie.rating === "go-for-it"
                                    ? "Go For It"
                                    : movie.rating === "timepass"
                                    ? "Timepass"
                                    : "Skip"}
                                </span>
                              )}
                            </div>

                            {/* Review Text */}
                            {movie.review && (
                              <p className="text-gray-300 text-xs sm:text-sm mb-3 line-clamp-2 sm:line-clamp-3">
                                {movie.review}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="bg-[#1a1a1a] rounded-2xl border border-gray-800 p-8 sm:p-16 text-center">
                      <Film className="w-12 h-12 sm:w-16 sm:h-16 text-gray-600 mx-auto mb-4" />
                      <p className="text-gray-400 text-base sm:text-lg font-medium">
                        No reviews yet
                      </p>
                    </div>
                  )}
                </>
              )}

              {/* COLLECTIONS TAB */}
              {activeTab === "collections" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                  {viewedProfile.lists && viewedProfile.lists.length > 0 ? (
                    viewedProfile.lists.map((list) => (
                      <div
                        key={list.listId}
                        onClick={() => navigate(`/list/${list.listId}`)}
                        className="bg-[#1a1a1a] rounded-2xl border border-gray-800 p-3 sm:p-4 hover:border-gray-700 transition-all cursor-pointer group"
                      >
                        <div className="flex gap-3 sm:gap-4">
                          <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gray-800 rounded-lg overflow-hidden flex-shrink-0">
                            {list.coverImage ? (
                              <img
                                src={list.coverImage}
                                alt={list.name}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-gray-600">
                                <List className="w-6 h-6 sm:w-8 sm:h-8" />
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-bold text-base sm:text-lg mb-1 group-hover:text-purple-400 transition-colors line-clamp-1">
                              {list.name}
                            </h3>
                            <p className="text-xs sm:text-sm text-gray-400 line-clamp-2 mb-2">
                              {list.description || "No description"}
                            </p>
                            <span className="text-xs font-semibold bg-gray-800 px-2 py-1 rounded inline-block">
                              {list.movieCount || 0} movies
                            </span>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-full text-center py-8 sm:py-10 text-gray-500">
                      No collections yet.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Custom scrollbar styles */}
      <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
};

export default UserProfile;
