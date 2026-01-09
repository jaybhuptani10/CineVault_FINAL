import React, { useEffect, useMemo, useState } from "react";
import {
  Film,
  TrendingUp,
  Users,
  Eye,
  Edit3,
  Calendar,
  Star,
  Clock,
  ThumbsUp,
  BarChart3,
  X,
  Camera,
  Plus,
  Trash2,
  Heart,
} from "lucide-react";
import Navbar from "../Navbar/Navbar";
import { useDispatch, useSelector } from "react-redux";
import { fetchUserProfile } from "../../store/authSlice";
import FavouriteFilms from "./FavouriteFilms";
import FavouriteMovieModal from "./FavouriteMovieModal";

import Header from "./Header";
import { fetchUserStats, fetchUserMovies } from "../../store/userSlice";
import { fetchFavorites } from "../../store/favouriteMoviesSlice";
import Watched from "./Watched";
import { fetchUserActivity } from "../../store/userActivitySlice";
import RecentActivity from "./RecentActivity";
import RecentReviews from "./RecentReviews";
import Lists from "./Lists";
import { getFollowers, getFollowing } from "../../store/socialSlice";
import { useNavigate } from "react-router-dom";

const Profile = () => {
  const [activeTab, setActiveTab] = useState("activity");
  const [activeFilmTab, setActiveFilmTab] = useState("all");
  const [activeNetworkTab, setActiveNetworkTab] = useState("followers");
  const [showEditModal, setShowEditModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showAddFavoriteModal, setShowAddFavoriteModal] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, error } = useSelector((state) => state.auth);
  const favorites = useSelector((state) => state.favorites.favorites);
  const { profile, stats, userMovies, favourites, loading } = useSelector(
    (state) => state.user
  );
  const {
    items,
    loading: activityLoading,
    error: activityError,
  } = useSelector((state) => state.userActivity);
  const { followers, following } = useSelector((state) => state.social);

  console.log("🎬 Favorites from Redux:", favorites);
  console.log("👤 User:", user);

  // console.log("User's favourites from user slice:", userMovies);
  // console.log("User's movies:", movies);
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token && !user) {
      dispatch(fetchUserProfile());
    } else if (user) {
      console.log("✅ User exists, fetching data...");
      dispatch(fetchUserStats());
      dispatch(fetchUserMovies());
      dispatch(fetchFavorites());
      dispatch(fetchUserActivity());
      // Fetch followers and following on initial load
      if (user.userId) {
        dispatch(getFollowers(user.userId));
        dispatch(getFollowing(user.userId));
      }
    }
  }, [dispatch, user]);

  useEffect(() => {
    if (activeTab === "network" && user?.userId) {
      dispatch(getFollowers(user.userId));
      dispatch(getFollowing(user.userId));
    }
  }, [activeTab, user?.userId, dispatch]);

  const status = [
    {
      label: "Total Films",
      value: stats?.totalWatched || "0",
      icon: Film,
      color: "from-red-600 to-rose-600",
    },
    {
      label: "This Year",
      value: stats?.watchedThisYear || "0",
      icon: Calendar,
      color: "from-red-600 to-rose-600",
    },
    {
      label: "Following",
      value: following?.length || "0",
      icon: Users,
      color: "from-red-600 to-rose-600",
    },
    {
      label: "Followers",
      value: followers?.length || "0",
      icon: TrendingUp,
      color: "from-red-600 to-rose-600",
    },
  ];

  const tabs = [
    { id: "activity", label: "Activity" },
    { id: "films", label: "Films" },
    { id: "reviews", label: "Reviews" },
    { id: "lists", label: "Lists" },
    { id: "analytics", label: "Analytics" },
    { id: "network", label: "Network" },
  ];

  // ✅ Dynamically compute film counts from actual userMovies data
  const filmTabs = useMemo(() => {
    if (!Array.isArray(userMovies) || userMovies.length === 0) {
      return [
        { id: "all", label: "All Films", count: 0 },
        { id: "perfection", label: "Perfection", count: 0, icon: Star },
        { id: "go-for-it", label: "Go For It", count: 0, icon: ThumbsUp },
        { id: "timepass", label: "Time Pass", count: 0, icon: Clock },
        { id: "skip", label: "Skip", count: 0, icon: Eye },
      ];
    }

    const perfectionCount = userMovies.filter(
      (m) => m.rating === "perfection"
    ).length;
    const goForItCount = userMovies.filter(
      (m) => m.rating === "go-for-it"
    ).length;
    const timePassCount = userMovies.filter(
      (m) => m.rating === "time-pass"
    ).length;
    const skipCount = userMovies.filter((m) => m.rating === "skip").length;

    return [
      { id: "all", label: "All Films", count: userMovies.length },
      {
        id: "perfection",
        label: "Perfection",
        count: perfectionCount,
        icon: Star,
      },
      {
        id: "go-for-it",
        label: "Go For It",
        count: goForItCount,
        icon: ThumbsUp,
      },
      { id: "timepass", label: "Time Pass", count: timePassCount, icon: Clock },
      { id: "skip", label: "Skip", count: skipCount, icon: Eye },
    ];
  }, [userMovies]);

  // favorites are stored in the Redux slice; derive from selector above
  // (no local state needed)

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-black text-white">
        <div className="text-lg animate-pulse">Loading your profile...</div>
      </div>
    );
  }
  if (error) {
    return (
      <div className="flex items-center justify-center h-screen bg-black text-white">
        <div className="text-red-400">{error}</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center h-screen bg-black text-gray-400">
        No user found. Please log in again.
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white relative overflow-hidden p-10">
      <style>{`
        @keyframes gradient-shift {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          33% { transform: translate(30px, -30px) rotate(120deg); }
          66% { transform: translate(-20px, 20px) rotate(240deg); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-20px) scale(1.05); }
        }
        @keyframes shimmer {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes scaleIn {
          from {
            opacity: 0;
            transform: scale(0.9);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        @keyframes slideInRight {
          from {
            opacity: 0;
            transform: translateX(30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        
        .animate-gradient-shift {
          animation: gradient-shift 25s ease-in-out infinite;
        }
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
        .animate-shimmer {
          background-size: 200% auto;
          animation: shimmer 3s linear infinite;
        }
        .animate-fadeInUp {
          animation: fadeInUp 0.6s ease-out forwards;
        }
        .animate-scaleIn {
          animation: scaleIn 0.5s ease-out forwards;
        }
        .animate-slideInRight {
          animation: slideInRight 0.6s ease-out forwards;
        }
        
        .glass-card {
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.02) 100%);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.08);
        }
        
        .glass-card-hover {
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        .glass-card-hover:hover {
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.04) 100%);
          border-color: rgba(239, 68, 68, 0.3);
          transform: translateY(-4px);
          box-shadow: 0 20px 40px rgba(239, 68, 68, 0.15);
        }
      `}</style>

      {/* Enhanced Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        {/* Primary gradient orbs */}
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-gradient-to-br from-red-600/20 via-rose-600/15 to-transparent rounded-full blur-3xl animate-gradient-shift"></div>
        <div
          className="absolute top-1/3 -right-32 w-[500px] h-[500px] bg-gradient-to-bl from-rose-500/15 via-pink-600/10 to-transparent rounded-full blur-3xl animate-gradient-shift"
          style={{ animationDelay: "5s" }}
        ></div>
        <div
          className="absolute -bottom-32 left-1/4 w-96 h-96 bg-gradient-to-tr from-red-700/15 via-rose-500/10 to-transparent rounded-full blur-3xl animate-gradient-shift"
          style={{ animationDelay: "10s" }}
        ></div>

        {/* Accent orbs */}
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-gradient-to-r from-purple-600/10 to-pink-600/10 rounded-full blur-2xl animate-float"></div>
        <div
          className="absolute bottom-1/4 right-1/3 w-48 h-48 bg-gradient-to-l from-orange-600/10 to-red-600/10 rounded-full blur-2xl animate-float"
          style={{ animationDelay: "3s" }}
        ></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Enhanced Profile Header */}
        <div className="animate-fadeInUp">
          <Header
            user={user}
            setShowEditModal={setShowEditModal}
            setShowShareModal={setShowShareModal}
            stats={status}
          />
        </div>

        {/* Enhanced Two-Tier Navigation System */}
        <div
          className="mb-8 animate-fadeInUp"
          style={{ animationDelay: "0.1s" }}
        >
          {/* Primary Navigation Tabs */}
          <div className="relative flex gap-3 flex-wrap glass-card rounded-2xl p-2.5 shadow-xl mb-4">
            {tabs.map((tab, idx) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative px-6 py-3 rounded-xl font-montserrat font-semibold text-sm transition-all duration-500 ease-out ${
                  activeTab === tab.id
                    ? "text-white scale-105"
                    : "text-gray-400 hover:text-white hover:bg-white/5 hover:scale-[1.02]"
                }`}
                style={{
                  animationDelay: `${idx * 0.05}s`,
                }}
              >
                {/* Active Tab Background */}
                {activeTab === tab.id && (
                  <>
                    <div className="absolute inset-0 bg-gradient-to-r from-red-600 via-rose-600 to-red-600 rounded-xl shadow-lg shadow-red-600/40 animate-shimmer opacity-90"></div>
                    <div className="absolute inset-0 bg-gradient-to-r from-red-600/50 via-rose-600/50 to-red-600/50 rounded-xl blur-sm"></div>
                  </>
                )}

                <span className="relative z-10">{tab.label}</span>

                {/* Hover Glow Effect */}
                {activeTab !== tab.id && (
                  <div className="absolute inset-0 bg-white/0 hover:bg-white/5 rounded-xl transition-all duration-300"></div>
                )}
              </button>
            ))}
          </div>

          {/* Secondary Filter Tabs - Only show when Films tab is active */}
          {activeTab === "films" && (
            <div className="flex gap-2 flex-wrap items-center animate-fadeInUp">
              {filmTabs.map((filmTab, idx) => {
                const Icon = filmTab.icon;
                return (
                  <button
                    key={filmTab.id}
                    onClick={() => setActiveFilmTab(filmTab.id)}
                    className={`group relative px-4 py-2 rounded-lg font-montserrat font-medium text-xs transition-all duration-300 flex items-center gap-2 ${
                      activeFilmTab === filmTab.id
                        ? "bg-white/10 text-white border border-red-600/50 shadow-md"
                        : "bg-white/5 text-gray-400 border border-white/10 hover:border-white/20 hover:text-white hover:bg-white/8"
                    }`}
                    style={{ animationDelay: `${idx * 0.05}s` }}
                  >
                    {Icon && (
                      <Icon
                        size={14}
                        className={
                          activeFilmTab === filmTab.id
                            ? "text-red-400"
                            : "text-gray-500"
                        }
                      />
                    )}
                    <span>{filmTab.label}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                        activeFilmTab === filmTab.id
                          ? "bg-red-600/30 text-red-300"
                          : "bg-white/10 text-gray-500"
                      }`}
                    >
                      {filmTab.count}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Content Sections */}
        {activeTab === "films" && (
          <div className="animate-fadeInUp" style={{ animationDelay: "0.2s" }}>
            <Watched activeFilmTab={activeFilmTab} movies={userMovies} />
          </div>
        )}

        {activeTab === "lists" && (
          <div className="animate-fadeInUp" style={{ animationDelay: "0.2s" }}>
            <Lists userId={user?._id || user?.userId || user?.user?._id} />
          </div>
        )}

        {activeTab === "activity" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Enhanced Favorite Films */}
              <div
                className="animate-fadeInUp"
                style={{ animationDelay: "0.2s" }}
              >
                <FavouriteFilms
                  favoriteFilms={favorites}
                  setShowAddFavoriteModal={setShowAddFavoriteModal}
                />
              </div>

              {/* Add Favorite Modal */}
              <FavouriteMovieModal
                isOpen={showAddFavoriteModal}
                onClose={() => setShowAddFavoriteModal(false)}
                existingFavorites={favorites}
                onAddFavorite={(movie) => {
                  dispatch(fetchFavorites());
                  setShowAddFavoriteModal(false);
                }}
              />

              {/* Recent Activity */}
              <div
                className="animate-fadeInUp"
                style={{ animationDelay: "0.3s" }}
              >
                <RecentActivity recentActivity={items} />
              </div>
            </div>

            {/* Enhanced Sidebar */}
            <div className="space-y-8">
              {/* Recent Reviews */}
              <div
                className="animate-slideInRight"
                style={{ animationDelay: "0.3s" }}
              >
                <RecentReviews reviews={items} />
              </div>
            </div>
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === "analytics" && (
          <div className="animate-fadeInUp" style={{ animationDelay: "0.2s" }}>
            <div className="glass-card glass-card-hover rounded-3xl p-8 shadow-2xl">
              <div className="flex items-center gap-4 mb-8">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-red-600 to-rose-600 rounded-2xl blur-lg opacity-50"></div>
                  <div className="relative p-4 bg-gradient-to-r from-red-600 to-rose-600 rounded-2xl">
                    <BarChart3 size={32} className="text-white" />
                  </div>
                </div>
                <div>
                  <h2 className="text-4xl font-cinzel font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                    Movie Analytics
                  </h2>
                  <p className="text-sm text-gray-400 font-montserrat mt-1">
                    Track your viewing patterns and insights
                  </p>
                </div>
              </div>

              <div className="relative h-96 flex items-center justify-center bg-gradient-to-br from-gray-900/40 to-gray-800/40 rounded-2xl border border-dashed border-gray-700/50 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-red-600/5 to-transparent animate-shimmer"></div>
                <div className="relative text-center z-10">
                  <div className="inline-block p-8 bg-gradient-to-br from-red-600/10 to-rose-600/10 rounded-full mb-6 animate-float">
                    <BarChart3 size={64} className="text-red-500/60" />
                  </div>
                  <p className="text-gray-300 font-montserrat text-xl mb-3">
                    Analytics Dashboard
                  </p>
                  <p className="text-sm text-gray-500 font-montserrat max-w-md mx-auto">
                    Detailed insights about your movie watching habits, ratings
                    distribution, and viewing trends will appear here.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "network" && (
          <div
            className="space-y-8 animate-fadeInUp"
            style={{ animationDelay: "0.2s" }}
          >
            {/* Enhanced Network Tabs */}
            <div className="flex gap-4 flex-wrap">
              <button
                onClick={() => setActiveNetworkTab("followers")}
                className={`group relative px-8 py-4 rounded-2xl font-montserrat font-semibold transition-all duration-300 ${
                  activeNetworkTab === "followers"
                    ? "bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-xl shadow-red-600/40 scale-105"
                    : "glass-card text-gray-400 hover:text-white hover:scale-105"
                }`}
              >
                <div className="flex items-center gap-3">
                  <TrendingUp
                    size={20}
                    className={
                      activeNetworkTab === "followers" ? "animate-float" : ""
                    }
                  />
                  <span>Followers</span>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      activeNetworkTab === "followers"
                        ? "bg-white/20"
                        : "bg-red-600/20 text-red-400"
                    }`}
                  >
                    {followers?.length || 0}
                  </span>
                </div>
              </button>

              <button
                onClick={() => setActiveNetworkTab("following")}
                className={`group relative px-8 py-4 rounded-2xl font-montserrat font-semibold transition-all duration-300 ${
                  activeNetworkTab === "following"
                    ? "bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-xl shadow-red-600/40 scale-105"
                    : "glass-card text-gray-400 hover:text-white hover:scale-105"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Users
                    size={20}
                    className={
                      activeNetworkTab === "following" ? "animate-float" : ""
                    }
                  />
                  <span>Following</span>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      activeNetworkTab === "following"
                        ? "bg-white/20"
                        : "bg-red-600/20 text-red-400"
                    }`}
                  >
                    {following?.length || 0}
                  </span>
                </div>
              </button>
            </div>

            {/* Enhanced User Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {activeNetworkTab === "followers" &&
                followers?.map((f, idx) => (
                  <div
                    key={f.userId}
                    onClick={() => navigate(`/profile/${f.userId}`)}
                    className="glass-card glass-card-hover rounded-2xl p-5 cursor-pointer animate-scaleIn"
                    style={{ animationDelay: `${idx * 0.05}s` }}
                  >
                    <div className="flex items-center gap-4">
                      {f.profilePic ? (
                        <div className="relative">
                          <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full blur-md opacity-50"></div>
                          <img
                            src={f.profilePic}
                            alt={f.fullName || f.username}
                            className="relative w-14 h-14 rounded-full object-cover border-2 border-white/10"
                          />
                        </div>
                      ) : (
                        <div className="relative">
                          <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full blur-md opacity-50"></div>
                          <div className="relative w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-xl border-2 border-white/10">
                            {f.fullName?.charAt(0).toUpperCase() ||
                              f.username?.charAt(0).toUpperCase() ||
                              "U"}
                          </div>
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-cinzel font-bold text-white truncate text-lg">
                          {f.fullName || f.username || "User"}
                        </h3>
                        <p className="text-sm text-gray-400 font-montserrat">
                          @{f.username}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}

              {activeNetworkTab === "following" &&
                following?.map((f, idx) => (
                  <div
                    key={f.userId}
                    onClick={() => navigate(`/profile/${f.userId}`)}
                    className="glass-card glass-card-hover rounded-2xl p-5 cursor-pointer animate-scaleIn"
                    style={{ animationDelay: `${idx * 0.05}s` }}
                  >
                    <div className="flex items-center gap-4">
                      {f.profilePic ? (
                        <div className="relative">
                          <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full blur-md opacity-50"></div>
                          <img
                            src={f.profilePic}
                            alt={f.fullName || f.username}
                            className="relative w-14 h-14 rounded-full object-cover border-2 border-white/10"
                          />
                        </div>
                      ) : (
                        <div className="relative">
                          <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full blur-md opacity-50"></div>
                          <div className="relative w-14 h-14 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white font-bold text-xl border-2 border-white/10">
                            {f.fullName?.charAt(0).toUpperCase() ||
                              f.username?.charAt(0).toUpperCase() ||
                              "U"}
                          </div>
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-cinzel font-bold text-white truncate text-lg">
                          {f.fullName || f.username || "User"}
                        </h3>
                        <p className="text-sm text-gray-400 font-montserrat">
                          @{f.username}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}

              {activeNetworkTab === "followers" &&
                (!followers || followers.length === 0) && (
                  <div className="col-span-full">
                    <div className="glass-card rounded-2xl p-16 text-center">
                      <div className="inline-block p-6 bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-full mb-4">
                        <TrendingUp size={48} className="text-gray-600" />
                      </div>
                      <p className="text-gray-400 font-montserrat text-lg">
                        No followers yet
                      </p>
                      <p className="text-gray-600 font-montserrat text-sm mt-2">
                        Start connecting with other movie enthusiasts!
                      </p>
                    </div>
                  </div>
                )}

              {activeNetworkTab === "following" &&
                (!following || following.length === 0) && (
                  <div className="col-span-full">
                    <div className="glass-card rounded-2xl p-16 text-center">
                      <div className="inline-block p-6 bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-full mb-4">
                        <Users size={48} className="text-gray-600" />
                      </div>
                      <p className="text-gray-400 font-montserrat text-lg">
                        Not following anyone yet
                      </p>
                      <p className="text-gray-600 font-montserrat text-sm mt-2">
                        Discover and follow movie lovers!
                      </p>
                    </div>
                  </div>
                )}
            </div>
          </div>
        )}
      </div>

      {/* Enhanced Edit Profile Modal */}
      {showEditModal && (
        <EditProfileModal
          user={user}
          onClose={() => setShowEditModal(false)}
          onSuccess={() => {
            setShowEditModal(false);
            dispatch(fetchUserProfile());
          }}
        />
      )}

      {/* Share Profile Modal */}
      {showShareModal && (
        <ShareProfileModal
          user={user}
          onClose={() => setShowShareModal(false)}
        />
      )}
    </div>
  );
};

// Edit Profile Modal Component
const EditProfileModal = ({ user, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    fullName: user?.fullName || "",
    bio: user?.bio || "",
    location: user?.location || "",
    interests: user?.interests?.join(", ") || "",
  });
  const [profilePic, setProfilePic] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(user?.profilePic || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfilePic(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const formDataToSend = new FormData();

      // Only append changed fields
      if (formData.fullName !== user?.fullName)
        formDataToSend.append("fullName", formData.fullName);
      if (formData.bio !== user?.bio)
        formDataToSend.append("bio", formData.bio);
      if (formData.location !== user?.location)
        formDataToSend.append("location", formData.location);
      if (formData.interests !== user?.interests?.join(", "))
        formDataToSend.append("interests", formData.interests);
      if (profilePic) formDataToSend.append("profilePic", profilePic);

      const { updateUserProfile } = await import("../auth/authService");
      await updateUserProfile(user.userId || user._id, formDataToSend);

      onSuccess();
    } catch (err) {
      console.error("Update profile error:", err);
      setError(err.response?.data?.error || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl animate-fadeInUp">
      <div className="relative w-full max-w-2xl glass-card rounded-3xl p-10 shadow-2xl border-2 border-white/10 animate-scaleIn max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-3 hover:bg-white/10 rounded-full transition-all duration-300 group"
        >
          <X
            size={24}
            className="group-hover:rotate-90 transition-transform duration-300"
          />
        </button>

        <h2 className="text-4xl font-cinzel font-bold mb-8 bg-gradient-to-r from-red-500 via-rose-500 to-pink-500 bg-clip-text text-transparent">
          Edit Profile
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Profile Picture */}
          <div className="flex items-center gap-6">
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-red-600 to-rose-600 rounded-full blur-xl group-hover:blur-2xl transition-all duration-300 opacity-60"></div>
              <div className="relative w-28 h-28 rounded-full overflow-hidden border-4 border-white/20 group-hover:border-white/40 transition-all duration-300">
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-red-600 to-rose-600 flex items-center justify-center text-4xl font-cinzel font-bold">
                    {user?.fullName?.charAt(0).toUpperCase() || "U"}
                  </div>
                )}
              </div>
              <label
                htmlFor="profilePic"
                className="absolute bottom-0 right-0 p-3 bg-gradient-to-r from-red-600 to-rose-600 rounded-full shadow-xl hover:scale-110 transition-transform duration-300 border-2 border-white/20 cursor-pointer"
              >
                <Camera size={18} className="text-white" />
                <input
                  type="file"
                  id="profilePic"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>
            <div>
              <h3 className="font-cinzel font-bold text-xl mb-2">
                Profile Picture
              </h3>
              <p className="text-sm text-gray-400 font-montserrat">
                Upload a new profile picture
              </p>
            </div>
          </div>

          {/* Full Name */}
          <div>
            <label className="block text-sm font-montserrat font-semibold mb-3 text-gray-300">
              Full Name
            </label>
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              className="w-full px-5 py-4 glass-card rounded-2xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all duration-300 font-montserrat"
              placeholder="Your full name"
            />
          </div>

          {/* Bio */}
          <div>
            <label className="block text-sm font-montserrat font-semibold mb-3 text-gray-300">
              Bio
            </label>
            <textarea
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              rows="3"
              className="w-full px-5 py-4 glass-card rounded-2xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all duration-300 font-montserrat resize-none"
              placeholder="Tell us about yourself..."
            />
          </div>

          {/* Location */}
          <div>
            <label className="block text-sm font-montserrat font-semibold mb-3 text-gray-300">
              Location
            </label>
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              className="w-full px-5 py-4 glass-card rounded-2xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all duration-300 font-montserrat"
              placeholder="City, Country"
            />
          </div>

          {/* Interests */}
          <div>
            <label className="block text-sm font-montserrat font-semibold mb-3 text-gray-300">
              Interests (comma-separated)
            </label>
            <input
              type="text"
              name="interests"
              value={formData.interests}
              onChange={handleChange}
              className="w-full px-5 py-4 glass-card rounded-2xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all duration-300 font-montserrat"
              placeholder="Action, Drama, Sci-Fi"
            />
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/50 rounded-xl text-red-400 text-sm font-montserrat">
              {error}
            </div>
          )}

          {/* Buttons */}
          <div className="flex gap-4 pt-6">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 px-8 py-4 glass-card hover:bg-white/10 rounded-2xl font-montserrat font-semibold transition-all duration-300 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-8 py-4 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 rounded-2xl font-montserrat font-semibold transition-all duration-300 shadow-xl hover:shadow-red-600/50 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Share Profile Modal Component with Pop Culture References
const ShareProfileModal = ({ user, onClose }) => {
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [selectedTheme, setSelectedTheme] = useState(0);

  const shareThemes = [
    {
      name: "Batman",
      icon: "🦇",
      message: `Gotham needs you! ${user?.fullName} invites you to check out their CineVault profile.`,
      color: "from-gray-900 to-yellow-600",
    },
    {
      name: "Avengers",
      icon: "⚡",
      message: `Avengers Assemble! ${user?.fullName} wants you to join their cinematic universe.`,
      color: "from-red-600 to-blue-600",
    },
    {
      name: "Star Wars",
      icon: "⭐",
      message: `May the Force be with you! ${user?.fullName} invites you to explore their movie galaxy.`,
      color: "from-blue-600 to-purple-600",
    },
    {
      name: "Harry Potter",
      icon: "⚡",
      message: `You're a wizard! ${user?.fullName} has sent you an owl to visit their magical movie collection.`,
      color: "from-purple-600 to-pink-600",
    },
    {
      name: "Lord of the Rings",
      icon: "💍",
      message: `One does not simply ignore ${user?.fullName}'s epic movie profile!`,
      color: "from-green-700 to-yellow-700",
    },
    {
      name: "Matrix",
      icon: "💊",
      message: `Take the red pill and see how deep ${user?.fullName}'s movie rabbit hole goes.`,
      color: "from-green-500 to-black",
    },
    {
      name: "Stranger Things",
      icon: "🔦",
      message: `Welcome to the Upside Down! ${user?.fullName} invites you to their strange world of cinema.`,
      color: "from-red-700 to-orange-600",
    },
    {
      name: "Marvel",
      icon: "🦸",
      message: `With great power comes great movies! Check out ${user?.fullName}'s heroic collection.`,
      color: "from-red-600 to-yellow-500",
    },
    {
      name: "DC",
      icon: "⚡",
      message: `Justice League unite! ${user?.fullName} summons you to their cinematic fortress.`,
      color: "from-blue-700 to-red-700",
    },
    {
      name: "Inception",
      icon: "🌀",
      message: `We need to go deeper! ${user?.fullName} invites you into their dream of cinema.`,
      color: "from-gray-700 to-blue-500",
    },
  ];

  const profileUrl = `${window.location.origin}/${user?.username}`;

  const handleCopy = (index) => {
    const theme = shareThemes[index];
    const textToCopy = `${theme.message}\n\n${profileUrl}`;

    navigator.clipboard.writeText(textToCopy).then(() => {
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    });
  };

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(profileUrl).then(() => {
      setCopiedIndex("url");
      setTimeout(() => setCopiedIndex(null), 2000);
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl animate-fadeInUp">
      <div className="relative w-full max-w-4xl glass-card rounded-3xl p-8 shadow-2xl border-2 border-white/10 animate-scaleIn max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-3 hover:bg-white/10 rounded-full transition-all duration-300 group"
        >
          <X
            size={24}
            className="group-hover:rotate-90 transition-transform duration-300"
          />
        </button>

        <h2 className="text-4xl font-cinzel font-bold mb-3 bg-gradient-to-r from-red-500 via-rose-500 to-pink-500 bg-clip-text text-transparent">
          Share Your Profile
        </h2>
        <p className="text-gray-400 font-montserrat mb-8">
          Choose a fun way to invite your friends!
        </p>

        {/* Profile URL */}
        <div className="mb-8 p-4 glass-card rounded-2xl">
          <label className="block text-sm font-montserrat font-semibold mb-3 text-gray-300">
            Your Profile Link
          </label>
          <div className="flex gap-3">
            <input
              type="text"
              value={profileUrl}
              readOnly
              className="flex-1 px-5 py-3 bg-white/5 rounded-xl border border-white/10 focus:outline-none font-montserrat text-sm"
            />
            <button
              onClick={handleCopyUrl}
              className={`px-6 py-3 rounded-xl font-montserrat font-semibold text-sm transition-all duration-300 ${
                copiedIndex === "url"
                  ? "bg-green-600 hover:bg-green-700"
                  : "bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700"
              }`}
            >
              {copiedIndex === "url" ? "✓ Copied!" : "Copy"}
            </button>
          </div>
        </div>

        {/* Pop Culture Themes */}
        <div className="space-y-4">
          <h3 className="text-xl font-cinzel font-bold text-white mb-4">
            Pop Culture Invites
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {shareThemes.map((theme, index) => (
              <div
                key={index}
                className={`group relative overflow-hidden rounded-2xl p-5 cursor-pointer transition-all duration-300 hover:scale-105 ${
                  selectedTheme === index ? "ring-2 ring-white/50" : ""
                }`}
                onClick={() => setSelectedTheme(index)}
              >
                {/* Background Gradient */}
                <div
                  className={`absolute inset-0 bg-gradient-to-r ${theme.color} opacity-20 group-hover:opacity-30 transition-opacity duration-300`}
                ></div>

                {/* Content */}
                <div className="relative z-10">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">{theme.icon}</span>
                      <h4 className="font-cinzel font-bold text-white">
                        {theme.name}
                      </h4>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopy(index);
                      }}
                      className={`px-4 py-2 rounded-lg font-montserrat font-semibold text-xs transition-all duration-300 ${
                        copiedIndex === index
                          ? "bg-green-600 hover:bg-green-700"
                          : "bg-white/10 hover:bg-white/20"
                      }`}
                    >
                      {copiedIndex === index ? "✓ Copied!" : "Copy"}
                    </button>
                  </div>
                  <p className="text-sm text-gray-300 font-montserrat leading-relaxed">
                    {theme.message}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Close Button */}
        <div className="mt-8 flex justify-end">
          <button
            onClick={onClose}
            className="px-8 py-3 glass-card hover:bg-white/10 rounded-2xl font-montserrat font-semibold transition-all duration-300"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default Profile;
