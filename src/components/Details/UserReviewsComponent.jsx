import React, { useState, useEffect, useCallback } from "react";
import {
  Star,
  ThumbsUp,
  MessageCircle,
  User,
  Pencil,
  Trash2,
} from "lucide-react";
import axios from "axios";
import { useSelector } from "react-redux";

const UserReviewsComponent = ({ movieId, refreshTrigger, onEdit }) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [visibleReviews, setVisibleReviews] = useState(5);
  const { user } = useSelector((state) => state.auth);

  const fetchReviews = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/movies/reviews/${movieId}`);
      const fetchedReviews = response.data.reviews || [];

      // Sort: Current user first, then newest first
      const sortedReviews = fetchedReviews.sort((a, b) => {
        const isUserA =
          user &&
          (String(a.userId) === String(user.userId) ||
            String(a.userId) === String(user.id));
        const isUserB =
          user &&
          (String(b.userId) === String(user.userId) ||
            String(b.userId) === String(user.id));

        if (isUserA && !isUserB) return -1;
        if (!isUserA && isUserB) return 1;

        return new Date(b.reviewedAt || 0) - new Date(a.reviewedAt || 0);
      });

      setReviews(sortedReviews);
    } catch (error) {
      console.error("Error fetching reviews:", error);
      setReviews([]);
    } finally {
      setLoading(false);
    }
  }, [movieId, user]);

  useEffect(() => {
    if (movieId) {
      fetchReviews();
    }
  }, [movieId, refreshTrigger, fetchReviews]);

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete your review?")) return;
    try {
      await axios.delete(`/api/movies/review/${movieId}`);
      // Remove from local state immediately
      setReviews((prev) => prev.filter((r) => r.userId !== user?.userId));
      fetchReviews(); // Verification fetch
    } catch (error) {
      console.error("Error deleting review:", error);
      alert("Failed to delete review");
    }
  };

  const getRatingStars = (rating) => {
    const ratingMap = {
      perfection: 5,
      "go-for-it": 4,
      "time-pass": 3,
      skip: 1,
    };
    return ratingMap[rating] || 0;
  };

  const getRatingColor = (rating) => {
    const colorMap = {
      perfection: "from-green-500 to-emerald-500",
      "go-for-it": "from-blue-500 to-cyan-500",
      "time-pass": "from-yellow-500 to-orange-500",
      skip: "from-red-500 to-pink-500",
    };
    return colorMap[rating] || "from-gray-500 to-gray-600";
  };

  const getRatingLabel = (rating) => {
    const labelMap = {
      perfection: "Perfection",
      "go-for-it": "Go for it",
      "time-pass": "Time pass",
      skip: "Skip",
    };
    return labelMap[rating] || "Rated";
  };

  if (loading && reviews.length === 0) {
    return (
      <div className="space-y-6">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="relative overflow-hidden rounded-3xl p-8 bg-gradient-to-br from-gray-900/60 to-gray-900/30 border border-gray-800 animate-pulse"
          >
            <div className="flex items-start gap-6">
              <div className="w-16 h-16 bg-gray-800 rounded-full"></div>
              <div className="flex-1 space-y-4">
                <div className="h-4 bg-gray-800 rounded w-1/4"></div>
                <div className="h-3 bg-gray-800 rounded w-1/3"></div>
                <div className="space-y-2">
                  <div className="h-3 bg-gray-800 rounded"></div>
                  <div className="h-3 bg-gray-800 rounded w-5/6"></div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (reviews.length === 0) {
    return (
      <div className="relative overflow-hidden rounded-3xl p-16 bg-gradient-to-br from-gray-900/60 to-gray-900/30 border border-gray-800/50 text-center">
        <div className="absolute inset-0 bg-gradient-to-br from-red-500/5 to-orange-500/5"></div>
        <div className="relative z-10">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-red-600/20 to-orange-600/20 rounded-full mb-6">
            <MessageCircle className="w-10 h-10 text-red-400" />
          </div>
          <h3 className="text-2xl font-bold text-white mb-3">No Reviews Yet</h3>
          <p className="text-gray-400 max-w-md mx-auto">
            Be the first to share your thoughts about this movie with the
            community!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {reviews.slice(0, visibleReviews).map((review, index) => {
        const isCurrentUser =
          user && (user.userId === review.userId || user.id === review.userId);

        return (
          <div
            key={index}
            className={`group relative overflow-hidden rounded-3xl p-8 bg-gradient-to-br from-gray-900/60 to-gray-900/30 border transition-all duration-500 ${
              isCurrentUser
                ? "border-red-500/50"
                : "border-gray-800 hover:border-red-500/30"
            }`}
          >
            {/* Animated background gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-red-500/0 to-orange-500/0 group-hover:from-red-500/5 group-hover:to-orange-500/5 transition-all duration-500"></div>

            {/* Glow effect */}
            <div className="absolute -inset-1 bg-gradient-to-r from-red-600/0 to-orange-600/0 group-hover:from-red-600/10 group-hover:to-orange-600/10 rounded-3xl blur-xl transition-all duration-500"></div>

            <div className="relative z-10">
              <div className="flex items-start gap-6 mb-6">
                {/* User Avatar */}
                <div className="relative flex-shrink-0">
                  <div className="absolute -inset-1 bg-gradient-to-r from-red-600 to-orange-600 rounded-full blur opacity-50 group-hover:opacity-75 transition-opacity"></div>
                  <div className="relative w-16 h-16 bg-gradient-to-br from-red-600 to-orange-600 rounded-full flex items-center justify-center ring-4 ring-gray-900">
                    <User className="w-8 h-8 text-white" />
                  </div>
                </div>

                {/* User Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h3 className="text-xl font-bold text-white mb-1 flex items-center gap-2">
                        {review.username}
                        {isCurrentUser && (
                          <span className="text-xs bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full border border-red-500/30">
                            You
                          </span>
                        )}
                      </h3>
                      <p className="text-sm text-gray-400">
                        {review.reviewedAt
                          ? new Date(review.reviewedAt).toLocaleDateString(
                              "en-US",
                              {
                                month: "long",
                                day: "numeric",
                                year: "numeric",
                              },
                            )
                          : "Recently"}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      {/* Rating Badge */}
                      {review.rating && (
                        <div
                          className={`px-4 py-2 bg-gradient-to-r ${getRatingColor(review.rating)} rounded-full shadow-lg`}
                        >
                          <span className="text-white font-bold text-sm">
                            {getRatingLabel(review.rating)}
                          </span>
                        </div>
                      )}

                      {/* Edit/Delete Actions for Owner */}
                      {isCurrentUser && (
                        <div className="flex items-center gap-2 ml-2">
                          <button
                            onClick={() =>
                              onEdit && onEdit(review.review, review.rating)
                            }
                            className="p-2 bg-gray-800 rounded-lg hover:bg-gray-700 text-gray-400 hover:text-white transition-colors"
                            title="Edit Review"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={handleDelete}
                            className="p-2 bg-gray-800 rounded-lg hover:bg-red-900/50 text-gray-400 hover:text-red-400 transition-colors"
                            title="Delete Review"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Star Rating */}
                  {review.rating && (
                    <div className="flex items-center gap-1 mb-4">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-5 h-5 ${
                            i < getRatingStars(review.rating)
                              ? "text-yellow-400 fill-yellow-400"
                              : "text-gray-700"
                          }`}
                        />
                      ))}
                    </div>
                  )}

                  {/* Review Text */}
                  {/* Review Text */}
                  {review.review && (
                    <div className="relative">
                      <div className="absolute -left-4 top-0 w-1 h-full bg-gradient-to-b from-red-500/50 to-orange-500/50 rounded-full"></div>
                      <p className="text-gray-300 leading-relaxed text-base pl-4">
                        {review.review}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons (Public) */}
              <div className="flex items-center gap-4 pt-6 border-t border-gray-800/50">
                <button className="flex items-center gap-2 px-4 py-2 bg-gray-800/50 hover:bg-gray-800 rounded-xl transition-all text-gray-400 hover:text-white">
                  <ThumbsUp className="w-4 h-4" />
                  <span className="text-sm font-medium">Helpful</span>
                </button>
                <button className="flex items-center gap-2 px-4 py-2 bg-gray-800/50 hover:bg-gray-800 rounded-xl transition-all text-gray-400 hover:text-white">
                  <MessageCircle className="w-4 h-4" />
                  <span className="text-sm font-medium">Reply</span>
                </button>
              </div>
            </div>
          </div>
        );
      })}

      {/* Load More Button */}
      {visibleReviews < reviews.length && (
        <div className="text-center pt-6">
          <button
            onClick={() => setVisibleReviews((prev) => prev + 5)}
            className="group relative px-8 py-4 bg-gradient-to-r from-red-600 to-orange-600 rounded-2xl font-semibold transition-all duration-300 hover:shadow-2xl hover:shadow-red-500/50 hover:scale-105 overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-orange-600 to-red-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <span className="relative text-white">
              Load More Reviews ({reviews.length - visibleReviews} remaining)
            </span>
          </button>
        </div>
      )}
    </div>
  );
};

export default UserReviewsComponent;
