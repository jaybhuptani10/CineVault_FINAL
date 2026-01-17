import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Film,
  ArrowLeft,
  Globe,
  User,
  Calendar,
  Share2,
  Check,
} from "lucide-react";
import axios from "axios";
import { toast } from "react-toastify";

const PublicListView = () => {
  const { listId } = useParams();
  const navigate = useNavigate();
  const [list, setList] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchPublicList();
  }, [listId]);

  const fetchPublicList = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/lists/public/${listId}`);
      console.log(response.data);
      setList(response.data);
    } catch (err) {
      console.error("Error fetching public list:", err);
      setError(err.response?.data?.error || "Failed to load list");
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success("Link copied to clipboard!");

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
      toast.error("Failed to copy link");
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-black flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error || !list) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-black flex items-center justify-center p-4">
        <div className="text-center">
          <Film className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h2 className="text-2xl font-cinzel font-bold text-gray-400 mb-2">
            {error || "List Not Found"}
          </h2>
          <p className="text-gray-500 mb-6">
            This list may be private or no longer exists
          </p>
          <button
            onClick={() => navigate("/")}
            className="px-6 py-3 bg-purple-600 hover:bg-purple-700 rounded-xl font-semibold transition-colors"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  const coverImage =
    list.coverImage ||
    (list.movies && list.movies.length > 0 ? list.movies[0].poster : null);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-black">
      {/* Header with Cover Image */}
      <div className="relative h-96 overflow-hidden">
        {coverImage ? (
          <>
            <img
              src={coverImage}
              alt={list.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-black/30"></div>
          </>
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900"></div>
        )}

        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="absolute top-6 left-6 p-3 bg-black/60 backdrop-blur-sm hover:bg-black/80 rounded-xl transition-colors flex items-center gap-2"
        >
          <ArrowLeft size={20} />
          <span className="font-medium">Back</span>
        </button>

        {/* Share Button */}
        <button
          onClick={handleShare}
          className="absolute top-6 right-6 p-3 bg-black/60 backdrop-blur-sm hover:bg-black/80 rounded-xl transition-colors flex items-center gap-2"
        >
          {copied ? (
            <>
              <Check size={20} className="text-green-400" />
              <span className="font-medium text-green-400">Copied!</span>
            </>
          ) : (
            <>
              <Share2 size={20} />
              <span className="font-medium">Share</span>
            </>
          )}
        </button>

        {/* List Info Overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-8">
          <div className="max-w-6xl mx-auto">
            {/* Creator Info */}
            <div className="flex items-center gap-3 mb-4">
              {list.creator?.profileImage ? (
                <img
                  src={list.creator.profileImage}
                  alt={list.creator.username}
                  className="w-10 h-10 rounded-full border-2 border-purple-500 object-cover"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center border-2 border-purple-400">
                  <User size={20} className="text-white" />
                </div>
              )}
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-white font-semibold text-lg">
                    {list.creator?.username || "Unknown User"}
                  </span>
                  <div className="flex items-center gap-1 px-2 py-0.5 bg-black/40 rounded-full border border-gray-600/50">
                    <Globe size={12} className="text-gray-400" />
                    <span className="text-xs text-gray-400 font-montserrat">
                      Public
                    </span>
                  </div>
                </div>
                <p className="text-xs text-gray-400 font-montserrat">
                  List Creator
                </p>
              </div>
            </div>

            <h1 className="text-5xl font-cinzel font-bold text-white mb-4">
              {list.name}
            </h1>
            {list.description && (
              <p className="text-lg text-gray-300 font-montserrat max-w-3xl mb-4">
                {list.description}
              </p>
            )}
            <div className="flex items-center gap-6 text-sm text-gray-400 font-montserrat">
              <div className="flex items-center gap-2">
                <Film size={16} />
                <span>{list.movies?.length || 0} movies</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar size={16} />
                <span>Created {formatDate(list.createdAt)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Movies Grid */}
      <div className="max-w-6xl mx-auto px-8 py-12">
        {list.movies && list.movies.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {list.movies.map((movie, idx) => (
              <div
                key={movie.movieId || idx}
                className="group relative overflow-hidden rounded-xl cursor-pointer transition-all duration-300 hover:scale-105"
              >
                <div className="aspect-[2/3] relative bg-gray-800">
                  {movie.poster ? (
                    <img
                      src={movie.poster}
                      alt={movie.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center">
                      <Film size={48} className="text-gray-600" />
                    </div>
                  )}

                  {/* Hover Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="absolute bottom-0 left-0 right-0 p-4">
                      <h3 className="font-semibold text-white font-cinzel line-clamp-2 mb-1">
                        {movie.title}
                      </h3>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <Film className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400 font-montserrat">
              No movies in this list yet
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PublicListView;
