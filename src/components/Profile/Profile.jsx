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
  Heart,
  MessageSquare,
  List,
  MapPin,
  Share2,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { fetchUserProfile } from "../../store/authSlice";
import FavouriteFilms from "./FavouriteFilms";
import FavouriteMovieModal from "./FavouriteMovieModal";
import { fetchUserStats, fetchUserMovies } from "../../store/userSlice";
import { fetchFavorites } from "../../store/favouriteMoviesSlice";
import Watched from "./Watched";
import { fetchUserActivity } from "../../store/userActivitySlice";
import RecentActivity from "./RecentActivity";
import Lists from "./Lists";
import { getFollowers, getFollowing } from "../../store/socialSlice";
import FollowersModal from "./FollowersModal";
import ShareModal from "./ShareModal";
import { updateUserProfile } from "../auth/authService";
import { toast } from "react-toastify";

const Profile = () => {
  const [activeTab, setActiveTab] = useState("films");
  const [activeFilmTab, setActiveFilmTab] = useState("all");
  const [showEditModal, setShowEditModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showAddFavoriteModal, setShowAddFavoriteModal] = useState(false);
  const [showFollowersModal, setShowFollowersModal] = useState(false);
  const [showFollowingModal, setShowFollowingModal] = useState(false);

  const dispatch = useDispatch();

  const { user, error } = useSelector((state) => state.auth);
  const favorites = useSelector((state) => state.favorites.favorites);
  const { stats, userMovies, loading } = useSelector((state) => state.user);
  const { items } = useSelector((state) => state.userActivity);
  const { followers, following } = useSelector((state) => state.social);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token && !user) {
      dispatch(fetchUserProfile());
    } else if (user) {
      dispatch(fetchUserStats());
      dispatch(fetchUserMovies());
      dispatch(fetchFavorites());
      dispatch(fetchUserActivity());
      if (user.userId) {
        dispatch(getFollowers(user.userId));
        dispatch(getFollowing(user.userId));
      }
    }
  }, [dispatch, user]);

  const tabs = [
    { id: "films", label: "Films", icon: Film, count: userMovies?.length || 0 },
    { id: "reviews", label: "Reviews", icon: Star, count: items?.length || 0 },
    { id: "lists", label: "Lists", icon: List, count: 0 },
    {
      id: "favorites",
      label: "Favorites",
      icon: Heart,
      count: favorites?.length || 0,
    },
  ];

  const filmTabs = useMemo(() => {
    if (!Array.isArray(userMovies) || userMovies.length === 0) {
      return [
        { id: "all", label: "All" },
        { id: "perfection", label: "Perfection" },
        { id: "go-for-it", label: "Go For It" },
        { id: "timepass", label: "Timepass" },
        { id: "skip", label: "Skip" },
      ];
    }

    return [
      { id: "all", label: "All", count: userMovies.length },
      {
        id: "perfection",
        label: "Perfection",
        count: userMovies.filter((m) => m.rating === "perfection").length,
      },
      {
        id: "go-for-it",
        label: "Go For It",
        count: userMovies.filter((m) => m.rating === "go-for-it").length,
      },
      {
        id: "timepass",
        label: "Timepass",
        count: userMovies.filter((m) => m.rating === "time-pass").length,
      },
      {
        id: "skip",
        label: "Skip",
        count: userMovies.filter((m) => m.rating === "skip").length,
      },
    ];
  }, [userMovies]);

  const filteredMovies = useMemo(() => {
    if (!Array.isArray(userMovies)) return [];
    if (activeFilmTab === "all") return userMovies;
    return userMovies.filter(
      (m) =>
        m.rating === activeFilmTab ||
        (activeFilmTab === "timepass" && m.rating === "time-pass")
    );
  }, [userMovies, activeFilmTab]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#0f0f0f]">
        <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#0f0f0f] text-white">
        <div className="text-red-400">{error}</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#0f0f0f] text-gray-400">
        No user found. Please log in again.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-white pt-20">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left Sidebar - Profile Card */}
          <div className="lg:col-span-1">
            <div className="bg-[#1a1a1a] rounded-2xl p-6 border border-gray-800 lg:sticky lg:top-6">
              {/* Profile Picture */}
              <div className="flex justify-center mb-4 relative group">
                {user.profilePic ? (
                  <img
                    src={user.profilePic}
                    alt={user.fullName}
                    className="w-32 h-32 rounded-full object-cover border-4 border-gray-800"
                  />
                ) : (
                  <div className="w-32 h-32 rounded-full bg-gradient-to-br from-red-600 to-rose-600 flex items-center justify-center text-white font-bold text-5xl border-4 border-gray-800">
                    {user.fullName?.charAt(0).toUpperCase() || "U"}
                  </div>
                )}
                <button
                  onClick={() => setShowEditModal(true)}
                  className="absolute bottom-0 right-1/4 p-2 bg-white text-black rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Camera className="w-4 h-4" />
                </button>
              </div>

              {/* Name and Username */}
              <div className="text-center mb-6">
                <h2 className="text-xl font-bold mb-1">{user.fullName}</h2>
                <p className="text-gray-400 text-sm">@{user.username}</p>
                {user.bio && (
                  <p className="text-gray-500 text-sm mt-2">{user.bio}</p>
                )}
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-4 mb-6 text-center">
                <div>
                  <div className="text-2xl font-bold">
                    {stats?.totalWatched || 0}
                  </div>
                  <div className="text-xs text-gray-400">Films</div>
                </div>
                <div>
                  <div className="text-2xl font-bold">{items?.length || 0}</div>
                  <div className="text-xs text-gray-400">Reviews</div>
                </div>
                <div>
                  <div className="text-2xl font-bold">
                    {favorites?.length || 0}
                  </div>
                  <div className="text-xs text-gray-400">Favorites</div>
                </div>
              </div>

              {/* Followers/Following */}
              <div className="flex items-center justify-center gap-2 mb-6 text-sm">
                <button
                  onClick={() => {
                    dispatch(getFollowers(user.userId));
                    setShowFollowersModal(true);
                  }}
                  className="flex items-center gap-1 hover:text-red-400 transition-colors cursor-pointer"
                >
                  <Users className="w-4 h-4 text-gray-400" />
                  <span className="font-semibold">
                    {followers?.length || 0}
                  </span>
                  <span className="text-gray-400">Followers</span>
                </button>
                <span className="text-gray-600">•</span>
                <button
                  onClick={() => {
                    dispatch(getFollowing(user.userId));
                    setShowFollowingModal(true);
                  }}
                  className="flex items-center gap-1 hover:text-purple-400 transition-colors"
                >
                  <span className="font-semibold">
                    {following?.length || 0}
                  </span>
                  <span className="text-gray-400">Following</span>
                </button>
              </div>

              {/* Location */}
              {user.location && (
                <div className="flex items-center justify-center gap-2 text-sm text-gray-400 mb-6">
                  <MapPin className="w-4 h-4" />
                  <span>{user.location}</span>
                </div>
              )}

              {/* Action Buttons */}
              <div className="space-y-2">
                <button
                  onClick={() => setShowEditModal(true)}
                  className="w-full py-2.5 bg-white text-black rounded-lg font-semibold hover:bg-gray-200 transition-all flex items-center justify-center gap-2"
                >
                  <Edit3 className="w-4 h-4" />
                  Edit Profile
                </button>
                <button
                  onClick={() => setShowShareModal(true)}
                  className="w-full py-2.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white rounded-lg font-semibold transition-all flex items-center justify-center gap-2"
                >
                  <Share2 className="w-4 h-4" />
                  Share Profile
                </button>
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-3">
            {/* Tabs */}
            <div className="bg-[#1a1a1a] rounded-2xl border border-gray-800 mb-6">
              <div className="flex items-center gap-2 p-2 overflow-x-auto scrollbar-hide">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all whitespace-nowrap ${
                        activeTab === tab.id
                          ? "bg-gradient-to-r from-red-600 to-rose-600 text-white"
                          : "text-gray-400 hover:text-white hover:bg-[#222]"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Film Filters */}
            {activeTab === "films" && (
              <div className="flex items-center gap-2 mb-6 flex-wrap">
                {filmTabs.map((filter) => (
                  <button
                    key={filter.id}
                    onClick={() => setActiveFilmTab(filter.id)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
                      activeFilmTab === filter.id
                        ? filter.id === "perfection"
                          ? "bg-purple-600 text-white"
                          : filter.id === "go-for-it"
                          ? "bg-green-600 text-white"
                          : filter.id === "timepass"
                          ? "bg-yellow-600 text-white"
                          : filter.id === "skip"
                          ? "bg-red-600 text-white"
                          : "bg-gradient-to-r from-red-600 to-rose-600 text-white"
                        : "bg-[#1a1a1a] text-gray-400 hover:text-white border border-gray-800"
                    }`}
                  >
                    {filter.label}
                    {filter.count !== undefined && (
                      <span className="ml-2 opacity-70">({filter.count})</span>
                    )}
                  </button>
                ))}
              </div>
            )}

            {/* Content */}
            <div>
              {/* Films Grid */}
              {activeTab === "films" && (
                <Watched
                  activeFilmTab={activeFilmTab}
                  movies={filteredMovies}
                />
              )}

              {/* Favorites */}
              {activeTab === "favorites" && (
                <FavouriteFilms
                  favoriteFilms={favorites}
                  setShowAddFavoriteModal={setShowAddFavoriteModal}
                />
              )}

              {/* Lists */}
              {activeTab === "lists" && (
                <Lists userId={user?._id || user?.userId || user?.user?._id} />
              )}

              {/* Reviews */}
              {activeTab === "reviews" && (
                <RecentActivity recentActivity={items} />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      <FollowersModal
        isOpen={showFollowersModal}
        onClose={() => setShowFollowersModal(false)}
        users={followers}
        title="Followers"
        type="followers"
      />

      <FollowersModal
        isOpen={showFollowingModal}
        onClose={() => setShowFollowingModal(false)}
        users={following}
        title="Following"
        type="following"
      />

      <FavouriteMovieModal
        isOpen={showAddFavoriteModal}
        onClose={() => setShowAddFavoriteModal(false)}
        existingFavorites={favorites}
        onAddFavorite={() => {
          dispatch(fetchFavorites());
          setShowAddFavoriteModal(false);
        }}
      />

      <ShareModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        user={user}
      />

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

    try {
      const formDataToSend = new FormData();
      if (formData.fullName !== user?.fullName)
        formDataToSend.append("fullName", formData.fullName);
      if (formData.bio !== user?.bio)
        formDataToSend.append("bio", formData.bio);
      if (formData.location !== user?.location)
        formDataToSend.append("location", formData.location);
      if (formData.interests !== user?.interests?.join(", "))
        formDataToSend.append("interests", formData.interests);
      if (profilePic) formDataToSend.append("profilePic", profilePic);

      await updateUserProfile(user.userId || user._id, formDataToSend);
      toast.success("Profile updated successfully!");
      onSuccess();
    } catch (err) {
      console.error("Update profile error:", err);
      toast.error(err.response?.data?.error || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-[#1a1a1a] rounded-2xl w-full max-w-2xl border border-gray-800 max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-800 flex items-center justify-between">
          <h2 className="text-2xl font-bold">Edit Profile</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-full transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Profile Picture */}
          <div className="flex items-center gap-6">
            <div className="relative group">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Profile"
                  className="w-24 h-24 rounded-full object-cover"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-4xl font-bold">
                  {user?.fullName?.charAt(0).toUpperCase() || "U"}
                </div>
              )}
              <label
                htmlFor="profilePic"
                className="absolute bottom-0 right-0 p-2 bg-white text-black rounded-full cursor-pointer hover:bg-gray-200 transition-colors"
              >
                <Camera size={16} />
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
              <h3 className="font-semibold mb-1">Profile Photo</h3>
              <p className="text-sm text-gray-400">
                Click the camera icon to update
              </p>
            </div>
          </div>

          {/* Form Fields */}
          <div>
            <label className="block text-sm font-medium mb-2">Full Name</label>
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-[#0f0f0f] border border-gray-800 rounded-lg focus:border-purple-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Bio</label>
            <textarea
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              rows={3}
              className="w-full px-4 py-3 bg-[#0f0f0f] border border-gray-800 rounded-lg focus:border-purple-500 focus:outline-none resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Location</label>
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-[#0f0f0f] border border-gray-800 rounded-lg focus:border-purple-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Interests (comma separated)
            </label>
            <input
              type="text"
              name="interests"
              value={formData.interests}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-[#0f0f0f] border border-gray-800 rounded-lg focus:border-purple-500 focus:outline-none"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-white text-black px-6 py-3 rounded-lg font-semibold hover:bg-gray-200 transition-all disabled:opacity-50"
            >
              {loading ? "Saving..." : "Save Changes"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 bg-gray-800 hover:bg-gray-700 rounded-lg font-semibold transition-all"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Profile;
