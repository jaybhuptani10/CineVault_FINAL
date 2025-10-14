import React, { useState } from "react";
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

const Profile = () => {
  const [activeTab, setActiveTab] = useState("profile");
  const [activeFilmTab, setActiveFilmTab] = useState("all");
  const [showEditModal, setShowEditModal] = useState(false);
  const [showAddFavoriteModal, setShowAddFavoriteModal] = useState(false);

  const stats = [
    {
      label: "Total Films",
      value: "719",
      icon: Film,
      color: "from-purple-500 to-pink-500",
    },
    {
      label: "This Year",
      value: "24",
      icon: Calendar,
      color: "from-blue-500 to-cyan-500",
    },
    {
      label: "Following",
      value: "2",
      icon: Users,
      color: "from-green-500 to-emerald-500",
    },
    {
      label: "Followers",
      value: "2",
      icon: TrendingUp,
      color: "from-orange-500 to-red-500",
    },
  ];

  const tabs = [
    { id: "profile", label: "Profile" },
    { id: "activity", label: "Activity" },
    { id: "films", label: "Films" },
    { id: "reviews", label: "Reviews" },
    { id: "watchlist", label: "Watchlist" },
    { id: "network", label: "Network" },
  ];

  const filmTabs = [
    { id: "all", label: "All Films", count: 719 },
    { id: "perfection", label: "Perfection", count: 45, icon: Star },
    { id: "goforit", label: "Go For It", count: 234, icon: ThumbsUp },
    { id: "timepass", label: "Time Pass", count: 340, icon: Clock },
    { id: "skip", label: "Skip", count: 100, icon: Eye },
  ];

  const [favoriteFilms] = useState([
    {
      title: "Jab We Met",
      color: "from-yellow-500 to-orange-600",
      year: "2007",
    },
    { title: "Iron Man", color: "from-red-600 to-red-800", year: "2008" },
    { title: "Inception", color: "from-blue-600 to-indigo-800", year: "2010" },
    { title: "The Dark Knight", color: "from-gray-800 to-black", year: "2008" },
  ]);

  const recentActivity = [
    { type: "watched", title: "Oppenheimer", rating: 4.5, time: "2 hours ago" },
    { type: "reviewed", title: "Barbie", rating: 4, time: "5 hours ago" },
    { type: "added", title: "Dune: Part Two", time: "1 day ago" },
    { type: "liked", title: "The Godfather", time: "2 days ago" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 text-white">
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

      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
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
        <div className="relative mb-12 group">
          <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 rounded-3xl blur opacity-25 group-hover:opacity-40 transition-all duration-500 animate-gradient-x"></div>

          <div className="relative bg-gradient-to-br from-gray-800/90 to-gray-900/90 backdrop-blur-xl rounded-3xl p-8 border border-gray-700/50 shadow-2xl overflow-hidden">
            <div className="absolute inset-0 opacity-5">
              <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-purple-500 via-pink-500 to-blue-500 animate-gradient-shift"></div>
            </div>

            <div className="relative flex flex-col md:flex-row items-center gap-8">
              {/* Enhanced Profile Picture */}
              <div className="relative">
                <div className="absolute -inset-4 bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500 rounded-full blur-xl opacity-75 transition-all duration-500 animate-spin-slow"></div>
                <div className="relative">
                  <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white/30 shadow-2xl backdrop-blur-sm bg-gradient-to-br from-purple-600 via-pink-600 to-blue-600 flex items-center justify-center text-5xl font-bold animate-float">
                    JB
                  </div>
                  <button className="absolute bottom-0 right-0 p-2.5 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full shadow-lg hover:scale-110 transition-all duration-300 animate-bounce-slow border-2 border-white/20">
                    <Edit3 size={18} />
                  </button>
                </div>
              </div>

              {/* Enhanced Profile Info */}
              <div className="flex-1 text-center md:text-left">
                <h1 className="text-5xl font-bold mb-3 bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent animate-gradient-x">
                  Jay Bhuptani
                </h1>
                <p className="text-gray-400 mb-5 text-lg">
                  Movie Enthusiast • Cinephile • Film Critic
                </p>
                <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                  <button
                    onClick={() => setShowEditModal(true)}
                    className="px-6 py-2.5 bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 rounded-full hover:from-purple-500 hover:via-pink-500 hover:to-purple-500 transition-all duration-300 shadow-lg hover:shadow-pink-500/50 hover:scale-105 font-medium animate-gradient-x"
                  >
                    Edit Profile
                  </button>
                  <button className="px-6 py-2.5 bg-gray-700/50 hover:bg-gray-600/50 rounded-full transition-all duration-300 border border-gray-600 hover:border-gray-500 font-medium">
                    Share Profile
                  </button>
                </div>
              </div>

              {/* Enhanced Stats with Animations */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full md:w-auto">
                {stats.map((stat, idx) => (
                  <div
                    key={idx}
                    className="relative group/stat animate-slideInUp"
                    style={{ animationDelay: `${idx * 0.1}s` }}
                  >
                    <div
                      className={`absolute -inset-1 bg-gradient-to-r ${stat.color} opacity-0 group-hover/stat:opacity-30 rounded-2xl blur-lg transition-all duration-500`}
                    ></div>
                    <div className="relative bg-gradient-to-br from-gray-800/90 to-gray-900/90 backdrop-blur-sm rounded-2xl p-5 border border-gray-700/50 hover:border-gray-600 transition-all duration-300 hover:scale-105 hover:-translate-y-1 shadow-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <div
                          className={`p-2 bg-gradient-to-r ${stat.color} rounded-lg`}
                        >
                          <stat.icon size={20} className="text-white" />
                        </div>
                      </div>
                      <div className="text-3xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                        {stat.value}
                      </div>
                      <div className="text-xs text-gray-400 font-medium mt-1">
                        {stat.label}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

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
          <div className="mb-8 overflow-x-auto">
            <div className="flex gap-2 min-w-max">
              {filmTabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveFilmTab(tab.id)}
                  className={`px-5 py-2.5 rounded-xl font-medium transition-all duration-300 flex items-center gap-2 ${
                    activeFilmTab === tab.id
                      ? "bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg scale-105"
                      : "bg-gray-800/50 text-gray-400 hover:text-white hover:bg-gray-700/50 hover:scale-105"
                  }`}
                >
                  {tab.icon && <tab.icon size={16} />}
                  {tab.label}
                  <span className="text-xs opacity-70">({tab.count})</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Enhanced Favorite Films */}
            <div className="relative group/fav">
              <div className="absolute -inset-1 bg-gradient-to-r from-yellow-600 to-orange-600 rounded-2xl blur opacity-20 group-hover/fav:opacity-30 transition-all duration-500"></div>
              <div className="relative bg-gradient-to-br from-gray-800/90 to-gray-900/90 backdrop-blur-xl rounded-2xl p-6 border border-gray-700/50 shadow-xl">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold flex items-center gap-2">
                    <div className="p-2 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-lg animate-pulse-slow">
                      <Star className="text-white" fill="currentColor" />
                    </div>
                    Favorite Films
                  </h2>
                  <button
                    onClick={() => setShowAddFavoriteModal(true)}
                    className="p-2 bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-500 hover:to-orange-500 rounded-lg transition-all duration-300 hover:scale-110 shadow-lg hover:shadow-yellow-500/30"
                  >
                    <Plus size={20} />
                  </button>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {favoriteFilms.map((film, idx) => (
                    <div
                      key={idx}
                      className="group/film relative overflow-hidden rounded-xl cursor-pointer animate-slideInUp"
                      style={{ animationDelay: `${idx * 0.1}s` }}
                    >
                      <div
                        className={`aspect-[2/3] bg-gradient-to-br ${film.color} flex items-end p-4 hover:scale-105 transition-all duration-500 shadow-lg hover:shadow-2xl`}
                      >
                        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent opacity-60 group-hover/film:opacity-80 transition-opacity duration-300"></div>
                        <button className="absolute top-2 right-2 p-1.5 bg-red-500/80 hover:bg-red-500 rounded-full opacity-0 group-hover/film:opacity-100 transition-all duration-300 hover:scale-110">
                          <Trash2 size={14} />
                        </button>
                        <button className="absolute top-2 left-2 p-1.5 bg-white/20 backdrop-blur-sm rounded-full opacity-0 group-hover/film:opacity-100 transition-all duration-300">
                          <Heart size={14} className="text-red-400" />
                        </button>
                        <div className="relative z-10 transform translate-y-2 group-hover/film:translate-y-0 transition-transform duration-300">
                          <p className="font-bold text-sm mb-1">{film.title}</p>
                          <p className="text-xs text-gray-300">{film.year}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-gradient-to-br from-gray-800/90 to-gray-900/90 backdrop-blur-xl rounded-2xl p-6 border border-gray-700/50 shadow-xl">
              <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                <div className="p-2 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg">
                  <TrendingUp className="text-white" />
                </div>
                Recent Activity
              </h2>
              <div className="space-y-3">
                {recentActivity.map((activity, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-4 p-4 bg-gradient-to-r from-gray-800/50 to-gray-800/30 rounded-xl hover:from-gray-700/50 hover:to-gray-700/30 transition-all duration-300 border border-gray-700/30 hover:border-gray-600/50 hover:scale-[1.02] animate-slideInUp"
                    style={{ animationDelay: `${idx * 0.1}s` }}
                  >
                    <div
                      className="w-12 h-12 bg-gradient-to-br from-purple-600 to-pink-600 rounded-lg flex items-center justify-center shadow-lg animate-float"
                      style={{ animationDelay: `${idx * 0.2}s` }}
                    >
                      <Film size={20} />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{activity.title}</p>
                      <p className="text-sm text-gray-400 capitalize">
                        {activity.type}
                      </p>
                    </div>
                    {activity.rating && (
                      <div className="flex items-center gap-1 text-yellow-400">
                        <Star size={16} fill="currentColor" />
                        <span className="font-bold">{activity.rating}</span>
                      </div>
                    )}
                    <p className="text-xs text-gray-500">{activity.time}</p>
                  </div>
                ))}
              </div>
            </div>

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
            <div className="bg-gradient-to-br from-gray-800/90 to-gray-900/90 backdrop-blur-xl rounded-2xl p-6 border border-gray-700/50 shadow-xl">
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg">
                  <Star className="text-white" />
                </div>
                Recent Reviews
              </h3>
              <div className="space-y-3">
                {["The Shawshank Redemption", "Pulp Fiction", "The Matrix"].map(
                  (movie, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-gradient-to-r from-gray-800/50 to-gray-800/30 rounded-lg hover:from-gray-700/50 hover:to-gray-700/30 transition-all duration-300 cursor-pointer hover:scale-[1.02] animate-slideInRight"
                      style={{ animationDelay: `${idx * 0.1}s` }}
                    >
                      <p className="font-medium text-sm mb-1">{movie}</p>
                      <div className="flex items-center gap-2">
                        <div className="flex">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              size={12}
                              className="text-yellow-400"
                              fill="currentColor"
                            />
                          ))}
                        </div>
                        <span className="text-xs text-gray-500">
                          {idx + 1}d ago
                        </span>
                      </div>
                    </div>
                  )
                )}
              </div>
            </div>

            {/* Watchlist Preview */}
            <div className="bg-gradient-to-br from-gray-800/90 to-gray-900/90 backdrop-blur-xl rounded-2xl p-6 border border-gray-700/50 shadow-xl">
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <div className="p-2 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-lg">
                  <Eye className="text-white" />
                </div>
                Watchlist
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {[1, 2, 3, 4].map((item) => (
                  <div
                    key={item}
                    className="aspect-[2/3] bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg hover:scale-105 transition-transform duration-300 cursor-pointer shadow-lg hover:shadow-blue-500/30 animate-slideInUp"
                    style={{ animationDelay: `${item * 0.1}s` }}
                  ></div>
                ))}
              </div>
              <button className="w-full mt-4 py-2 bg-gradient-to-r from-gray-700 to-gray-800 hover:from-gray-600 hover:to-gray-700 rounded-lg text-sm transition-all duration-300 border border-gray-600 hover:border-gray-500">
                View All
              </button>
            </div>
          </div>
        </div>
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
