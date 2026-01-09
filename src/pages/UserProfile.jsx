import React, { useEffect } from "react";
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
  Loader,
} from "lucide-react";
import { toast } from "react-toastify";

const UserProfile = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { viewedProfile, profileLoading } = useSelector(
    (state) => state.social
  );
  const { following } = useSelector((state) => state.social);
  const currentUser = useSelector((state) => state.auth.user);

  useEffect(() => {
    if (userId) {
      dispatch(getUserProfile(userId));
    }
  }, [userId, dispatch]);

  const isFollowing = following.some((f) => f.userId === userId);
  const isOwnProfile =
    currentUser?._id === userId || currentUser?.userId === userId;

  const handleFollow = async () => {
    try {
      if (isFollowing) {
        await dispatch(unfollowUser(userId)).unwrap();
        toast.success("Unfollowed user");
      } else {
        await dispatch(followUser(userId)).unwrap();
        toast.success("Following user!");
      }
    } catch (error) {
      toast.error("Failed to update follow status");
    }
  };

  if (profileLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-900 to-black flex items-center justify-center">
        <Loader className="w-12 h-12 text-purple-500 animate-spin" />
      </div>
    );
  }

  if (!viewedProfile) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-900 to-black flex items-center justify-center text-white">
        <div className="text-center">
          <Lock className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Profile Not Available</h2>
          <p className="text-gray-400 mb-6">
            This profile is private or doesn't exist
          </p>
          <button
            onClick={() => navigate(-1)}
            className="px-6 py-3 bg-purple-600 hover:bg-purple-700 rounded-lg font-medium transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-900 to-black text-white">
      {/* Header */}
      <div className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto px-4 py-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-6"
          >
            <ArrowLeft className="w-5 h-5" />
            Back
          </button>

          {/* Profile Header */}
          <div className="flex items-start gap-6">
            {/* Avatar */}
            {viewedProfile.profilePic ? (
              <img
                src={viewedProfile.profilePic}
                alt={viewedProfile.fullName || viewedProfile.username}
                className="w-24 h-24 rounded-full object-cover flex-shrink-0"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-4xl flex-shrink-0">
                {viewedProfile.fullName?.charAt(0).toUpperCase() || "U"}
              </div>
            )}

            {/* User Info */}
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-bold">
                  {viewedProfile.fullName || viewedProfile.username}
                </h1>
                {viewedProfile.isPrivate && (
                  <Lock className="w-5 h-5 text-gray-400" />
                )}
              </div>
              <p className="text-gray-400 mb-4">@{viewedProfile.username}</p>

              {viewedProfile.bio && (
                <p className="text-gray-300 mb-4 max-w-2xl">
                  {viewedProfile.bio}
                </p>
              )}

              {/* Stats */}
              <div className="flex gap-6 mb-4">
                <div>
                  <span className="font-bold text-xl">
                    {viewedProfile.followersCount || 0}
                  </span>
                  <span className="text-gray-400 ml-1">Followers</span>
                </div>
                <div>
                  <span className="font-bold text-xl">
                    {viewedProfile.followingCount || 0}
                  </span>
                  <span className="text-gray-400 ml-1">Following</span>
                </div>
              </div>

              {/* Action Buttons */}
              {!isOwnProfile && (
                <div className="flex gap-3">
                  <button
                    onClick={handleFollow}
                    className={`flex items-center gap-2 px-6 py-2.5 rounded-lg font-medium transition-colors ${
                      isFollowing
                        ? "bg-gray-700 hover:bg-gray-600"
                        : "bg-white/10 hover:bg-white/15 border border-white/20"
                    }`}
                  >
                    {isFollowing ? (
                      <>
                        <UserMinus className="w-4 h-4" />
                        Unfollow
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-4 h-4" />
                        Follow
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Movie Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="p-6 bg-gray-800/30 border border-gray-700/50 rounded-xl">
            <Film className="w-8 h-8 text-purple-400 mb-2" />
            <div className="text-2xl font-bold">
              {viewedProfile.moviesWatched || 0}
            </div>
            <div className="text-sm text-gray-400">Movies Watched</div>
          </div>

          <div className="p-6 bg-gray-800/30 border border-gray-700/50 rounded-xl">
            <Heart className="w-8 h-8 text-red-400 mb-2" />
            <div className="text-2xl font-bold">
              {viewedProfile.favoritesCount || 0}
            </div>
            <div className="text-sm text-gray-400">Favorites</div>
          </div>

          <div className="p-6 bg-gray-800/30 border border-gray-700/50 rounded-xl">
            <Star className="w-8 h-8 text-yellow-400 mb-2" />
            <div className="text-2xl font-bold">
              {viewedProfile.reviewsCount || 0}
            </div>
            <div className="text-sm text-gray-400">Reviews</div>
          </div>

          <div className="p-6 bg-gray-800/30 border border-gray-700/50 rounded-xl">
            <Eye className="w-8 h-8 text-emerald-400 mb-2" />
            <div className="text-2xl font-bold">
              {viewedProfile.listsCount || 0}
            </div>
            <div className="text-sm text-gray-400">Lists</div>
          </div>
        </div>

        {/* Recent Activity or Favorite Movies */}
        {viewedProfile.recentMovies &&
          viewedProfile.recentMovies.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold mb-4">Recent Activity</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {viewedProfile.recentMovies.map((movie) => (
                  <div
                    key={movie.id}
                    onClick={() => navigate(`/movie/${movie.id}`)}
                    className="cursor-pointer group"
                  >
                    <img
                      src={movie.poster}
                      alt={movie.title}
                      className="w-full rounded-lg group-hover:scale-105 transition-transform"
                    />
                    <p className="text-sm text-gray-300 mt-2 truncate">
                      {movie.title}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
      </div>
    </div>
  );
};

export default UserProfile;
