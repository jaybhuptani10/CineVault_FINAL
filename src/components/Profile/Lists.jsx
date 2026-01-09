import React, { useState, useEffect } from "react";
import { Lock, Globe, Film, Trash2, Share2, Check } from "lucide-react";
import { getUserLists, deleteList } from "../../services/listService";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const Lists = ({ userId }) => {
  const [lists, setLists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedListId, setCopiedListId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchLists();
  }, [userId]);

  const fetchLists = async () => {
    try {
      setLoading(true);
      if (!userId) {
        setLoading(false);
        return;
      }
      const userLists = await getUserLists(userId);

      // Handle response structure (array vs object with lists property)
      const listsArray = Array.isArray(userLists)
        ? userLists
        : userLists.lists || [];
      setLists(listsArray);
    } catch (error) {
      console.error("Error fetching lists:", error);
      toast.error("Failed to load lists");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteList = async (listId, listName) => {
    if (!window.confirm(`Are you sure you want to delete "${listName}"?`)) {
      return;
    }

    try {
      await deleteList(listId);
      toast.success("List deleted successfully");
      fetchLists();
    } catch (error) {
      console.error("Error deleting list:", error);
      toast.error("Failed to delete list");
    }
  };

  const handleListClick = (listId) => {
    navigate(`/lists/${listId}`);
  };

  const handleShareList = async (e, list) => {
    e.stopPropagation();

    if (list.isPrivate) {
      toast.error("Cannot share private lists");
      return;
    }

    const uniqueId = list._id || list.id || list.listId;
    const shareUrl = `${window.location.origin}/lists/${uniqueId}`;

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedListId(uniqueId);
      toast.success("Link copied to clipboard!");

      setTimeout(() => {
        setCopiedListId(null);
      }, 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
      toast.error("Failed to copy link");
    }
  };

  // Get cover image - use custom cover or first movie poster
  const getCoverImage = (list) => {
    if (list.coverImage) return list.coverImage;
    if (list.movies && list.movies.length > 0) {
      return list.movies[0].poster;
    }
    return null;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (lists.length === 0) {
    return (
      <div className="text-center py-20">
        <Film className="w-16 h-16 text-gray-600 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-400 mb-2">
          No Lists Yet
        </h3>
        <p className="text-gray-500">
          Create custom lists to organize your favorite movies
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {lists.map((list) => {
        const uniqueId = list._id || list.id || list.listId;
        const coverImage = getCoverImage(list);
        const isCopied = copiedListId === uniqueId;

        return (
          <div
            key={uniqueId}
            className="group relative bg-gray-900/50 border border-gray-800/50 rounded-2xl overflow-hidden hover:border-gray-700/50 transition-all duration-300 hover:scale-[1.02]"
          >
            {/* Cover Image */}
            <div
              onClick={() => handleListClick(uniqueId)}
              className="cursor-pointer relative h-64 bg-gray-950 overflow-hidden"
            >
              {coverImage ? (
                <img
                  src={coverImage}
                  alt={list.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center">
                  <Film className="w-16 h-16 text-gray-700" />
                </div>
              )}

              {/* Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent opacity-60"></div>

              {/* Privacy Badge */}
              <div className="absolute top-3 left-3 px-3 py-1.5 bg-black/60 backdrop-blur-sm rounded-lg border border-gray-700/50 flex items-center gap-2">
                {list.isPrivate ? (
                  <>
                    <Lock className="w-3.5 h-3.5 text-gray-400" />
                    <span className="text-xs font-medium text-gray-300">
                      Private
                    </span>
                  </>
                ) : (
                  <>
                    <Globe className="w-3.5 h-3.5 text-gray-400" />
                    <span className="text-xs font-medium text-gray-300">
                      Public
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* List Info */}
            <div className="p-5">
              <div className="mb-3">
                <h3
                  onClick={() => handleListClick(uniqueId)}
                  className="text-xl font-cinzel font-bold text-white cursor-pointer hover:text-purple-400 transition-colors line-clamp-1 mb-2"
                >
                  {list.name}
                </h3>
                {list.description && (
                  <p className="text-sm text-gray-400 font-montserrat line-clamp-2">
                    {list.description}
                  </p>
                )}
              </div>

              {/* Stats and Actions */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-800/50">
                <div className="flex items-center gap-2">
                  <Film className="w-4 h-4 text-purple-400" />
                  <span className="text-sm text-gray-300 font-medium font-montserrat">
                    {list.movies?.length ?? list.movieCount ?? 0}{" "}
                    {(list.movies?.length ?? list.movieCount ?? 0) === 1
                      ? "movie"
                      : "movies"}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {/* Share Button */}
                  {!list.isPrivate && (
                    <button
                      onClick={(e) => handleShareList(e, list)}
                      className="p-2 hover:bg-blue-600/20 rounded-lg transition-colors group/share relative"
                      title="Share list"
                    >
                      {isCopied ? (
                        <Check className="w-4 h-4 text-green-400" />
                      ) : (
                        <Share2 className="w-4 h-4 text-gray-400 group-hover/share:text-blue-400" />
                      )}
                    </button>
                  )}

                  {/* Delete Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteList(uniqueId, list.name);
                    }}
                    className="p-2 hover:bg-red-600/20 rounded-lg transition-colors group/delete"
                    title="Delete list"
                  >
                    <Trash2 className="w-4 h-4 text-gray-400 group-hover/delete:text-red-400" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default Lists;
