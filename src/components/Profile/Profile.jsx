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
import {
  fetchUserStats,
  fetchUserMovies,
  fetchFavoriteMovies,
} from "../../store/userSlice";
import Watched from "./Watched";
import { fetchUserActivity } from "../../store/userActivitySlice";
import RecentActivity from "./RecentActivity";
import RecentReviews from "./RecentReviews";
import Watchlist from "./Watchlist";

const Profile = () => {
  const [activeTab, setActiveTab] = useState("activity");
  const [activeFilmTab, setActiveFilmTab] = useState("all");
  const [showEditModal, setShowEditModal] = useState(false);
  const [showAddFavoriteModal, setShowAddFavoriteModal] = useState(false);
  const dispatch = useDispatch();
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
  console.log("User's recent activity:", items);
  // console.log("User's favourites from user slice:", userMovies);
  // console.log("User's movies:", movies);
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token && !user) {
      dispatch(fetchUserProfile());
    } else {
      dispatch(fetchUserStats());
      dispatch(fetchUserMovies());
      dispatch(fetchFavoriteMovies());
      dispatch(fetchUserActivity());
    }
  }, [dispatch, user]);

  const status = [
    {
      label: "Total Films",
      value: stats?.totalWatched || "0",
      icon: Film,
      color: "from-purple-500 to-pink-500",
    },
    {
      label: "This Year",
      value: stats?.watchedThisYear || "0",
      icon: Calendar,
      color: "from-blue-500 to-cyan-500",
    },
    {
      label: "Following",
      value: stats?.following || "0",
      icon: Users,
      color: "from-green-500 to-emerald-500",
    },
    {
      label: "Followers",
      value: stats?.followers || "0",
      icon: TrendingUp,
      color: "from-orange-500 to-red-500",
    },
  ];

  const tabs = [
    { id: "activity", label: "Activity" },
    { id: "films", label: "Films" },
    { id: "reviews", label: "Reviews" },
    { id: "watchlist", label: "Watchlist" },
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
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 text-white relative overflow-hidden">
      <style>{`
        @keyframes gradient-x {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        @keyframes gradient-shift {
          0% { transform: rotate(0deg) scale(1); }
          50% { transform: rotate(180deg) scale(1.1); }
          100% { transform: rotate(360deg) scale(1); }
        }
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
        @keyframes pulse-slow {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }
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
        
        .animate-gradient-x {
          background-size: 200% 200%;
          animation: gradient-x 3s ease infinite;
        }
        .animate-gradient-shift {
          animation: gradient-shift 20s ease infinite;
        }
        .animate-spin-slow {
          animation: spin-slow 8s linear infinite;
        }
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
        .animate-bounce-slow {
          animation: bounce-slow 2s ease-in-out infinite;
        }
        .animate-pulse-slow {
          animation: pulse-slow 3s ease-in-out infinite;
        }
        .animate-slideInUp {
          animation: slideInUp 0.6s ease-out forwards;
        }
        .animate-slideInRight {
          animation: slideInRight 0.6s ease-out forwards;
        }
      `}</style>
      <Navbar />
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-50">
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-600/10 rounded-full blur-3xl animate-pulse"></div>
        <div
          className="absolute bottom-20 right-10 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: "0.7s" }}
        ></div>
        <div
          className="absolute top-1/2 left-1/2 w-80 h-80 bg-pink-600/10 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: "1s" }}
        ></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-8">
        {/* Enhanced Profile Header */}
        <Header
          user={user}
          setShowEditModal={setShowEditModal}
          stats={status}
        />

        {/* Navigation Tabs */}
        <div className="mb-8 overflow-x-auto">
          <div className="flex gap-2 min-w-max bg-gradient-to-r from-gray-800/40 via-gray-800/30 to-gray-800/40 backdrop-blur-sm rounded-2xl p-2 border border-gray-700/50">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
                  activeTab === tab.id
                    ? "bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 text-white shadow-lg shadow-purple-500/30 scale-105 animate-gradient-x"
                    : "text-gray-400 hover:text-white hover:bg-gray-700/50 hover:scale-105"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Films Sub-tabs */}
        {activeTab === "films" && (
          <Watched
            filmTabs={filmTabs}
            activeFilmTab={activeFilmTab}
            setActiveFilmTab={setActiveFilmTab}
            movies={userMovies}
          />
        )}
        {activeTab === "activity" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Enhanced Favorite Films */}
              <FavouriteFilms
                favoriteFilms={favorites}
                setShowAddFavoriteModal={setShowAddFavoriteModal}
              />

              {/* Add Favorite Modal (controlled from this Profile page) */}
              <FavouriteMovieModal
                isOpen={showAddFavoriteModal}
                onClose={() => setShowAddFavoriteModal(false)}
                existingFavorites={favorites}
                onAddFavorite={(movie) => {
                  // after a successful add the modal should have posted to the server;
                  // re-fetch authoritative favorites from the server slice
                  dispatch(fetchFavorites());
                  setShowAddFavoriteModal(false);
                }}
              />

              {/* Recent Activity */}
              <RecentActivity recentActivity={items} />

              {/* Analytics Graph Placeholder */}
              <div className="bg-gradient-to-br from-gray-800/90 to-gray-900/90 backdrop-blur-xl rounded-2xl p-6 border border-gray-700/50 shadow-xl">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <div className="p-2 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg">
                    <BarChart3 className="text-white" />
                  </div>
                  Movie Analytics
                </h2>
                <div className="h-64 flex items-center justify-center bg-gradient-to-br from-gray-800/30 to-gray-900/30 rounded-xl border border-dashed border-gray-700">
                  <div className="text-center">
                    <BarChart3
                      size={48}
                      className="mx-auto mb-3 text-gray-600 animate-bounce-slow"
                    />
                    <p className="text-gray-500">
                      Analytics chart will appear here
                    </p>
                    <p className="text-xs text-gray-600 mt-2">Coming soon...</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Recent Reviews */}
              <RecentReviews reviews={items} />

              {/* Watchlist Preview */}
              <Watchlist watchlist={items} />
            </div>
          </div>
        )}
      </div>

      {/* Edit Profile Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="relative w-full max-w-2xl bg-gradient-to-br from-gray-900 to-gray-800 rounded-3xl p-8 border border-gray-700/50 shadow-2xl">
            <button
              onClick={() => setShowEditModal(false)}
              className="absolute top-4 right-4 p-2 hover:bg-gray-700/50 rounded-full transition-all duration-300"
            >
              <X size={24} />
            </button>

            <h2 className="text-3xl font-bold mb-6 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              Edit Profile
            </h2>

            <div className="space-y-6">
              <div className="flex items-center gap-6">
                <div className="relative group">
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full blur-lg group-hover:blur-xl transition-all duration-300"></div>
                  <div className="relative w-24 h-24 rounded-full overflow-hidden border-4 border-white/20">
                    <div className="w-full h-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center text-3xl font-bold">
                      JB
                    </div>
                  </div>
                  <button className="absolute bottom-0 right-0 p-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full shadow-lg hover:scale-110 transition-transform">
                    <Camera size={16} />
                  </button>
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Profile Picture</h3>
                  <p className="text-sm text-gray-400">
                    Upload a new profile picture
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-300">
                  Year
                </label>
                <input
                  type="text"
                  placeholder="2024"
                  className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all duration-300"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-300">
                  Poster Color
                </label>
                <div className="grid grid-cols-5 gap-3">
                  {[
                    "bg-red-600",
                    "bg-blue-600",
                    "bg-green-600",
                    "bg-yellow-600",
                    "bg-purple-600",
                  ].map((color, idx) => (
                    <button
                      key={idx}
                      className={`aspect-square ${color} rounded-lg hover:scale-110 transition-transform duration-300 border-2 border-transparent hover:border-white`}
                    />
                  ))}
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  onClick={() => setShowAddFavoriteModal(false)}
                  className="flex-1 px-6 py-3 bg-gray-700 hover:bg-gray-600 rounded-xl font-medium transition-all duration-300"
                >
                  Cancel
                </button>
                <button
                  onClick={() => setShowAddFavoriteModal(false)}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-500 hover:to-orange-500 rounded-xl font-medium transition-all duration-300 shadow-lg hover:shadow-yellow-500/50"
                >
                  Add Film
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
