import React, { useState, useEffect, useMemo } from "react";
import { X, Plus, Check, Lock, Globe, Loader } from "lucide-react";
import { useSelector, useDispatch } from "react-redux";
import {
  fetchUserLists,
  createNewList,
  addMovieToList as addMovieToListThunk,
} from "../../store/listsSlice";
import { toast } from "react-toastify";

const SaveToListModal = ({ isOpen, onClose, movie }) => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { lists, loading, lastFetched } = useSelector((state) => state.lists);

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newListName, setNewListName] = useState("");
  const [newListDescription, setNewListDescription] = useState("");
  const [isPrivate, setIsPrivate] = useState(false);

  // Memoize which lists already contain this movie
  const addedToLists = useMemo(() => {
    const listsWithMovie = new Set();
    lists.forEach((list) => {
      if (list.movies?.some((m) => m.movieId === String(movie.id))) {
        const listId = list._id || list.id || list.listId;
        listsWithMovie.add(listId);
      }
    });
    return listsWithMovie;
  }, [lists, movie.id]);

  useEffect(() => {
    if (isOpen && user) {
      const userId = user._id || user.userId;
      if (userId) {
        // Only fetch if lists are empty or stale (older than 5 minutes)
        const shouldFetch =
          lists.length === 0 || Date.now() - (lastFetched || 0) > 300000;

        if (shouldFetch) {
          dispatch(fetchUserLists(userId));
        }
      }
    }
  }, [isOpen, user, dispatch, lists.length, lastFetched]);

  const handleAddToList = async (listId) => {
    try {
      const userId = user?._id || user?.userId;
      const movieData = {
        movieId: String(movie.id),
        title: movie.title,
        poster: `https://image.tmdb.org/t/p/w500${movie.poster_path}`,
      };

      await dispatch(
        addMovieToListThunk({ listId, movieData, userId })
      ).unwrap();
      toast.success("Movie added to list!");
    } catch (error) {
      console.error("Error adding to list:", error);
      toast.error("Failed to add movie to list");
    }
  };

  const handleCreateList = async () => {
    if (!newListName.trim()) {
      toast.error("Please enter a list name");
      return;
    }

    try {
      const userId = user?._id || user?.userId;
      const result = await dispatch(
        createNewList({
          name: newListName,
          description: newListDescription,
          isPrivate,
          userId,
        })
      ).unwrap();

      const listId = result._id || result.id || result.listId;

      // Add the movie to the newly created list
      const movieData = {
        movieId: String(movie.id),
        title: movie.title,
        poster: `https://image.tmdb.org/t/p/w500${movie.poster_path}`,
      };

      await dispatch(
        addMovieToListThunk({ listId, movieData, userId })
      ).unwrap();

      toast.success("List created and movie added!");
      setShowCreateForm(false);
      setNewListName("");
      setNewListDescription("");
      setIsPrivate(false);
    } catch (error) {
      console.error("Error creating list:", error);
      toast.error("Failed to create list");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="relative w-full max-w-md bg-gray-900 rounded-2xl shadow-2xl max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-800">
          <h2 className="text-2xl font-bold text-white">Save to List</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {loading && !showCreateForm ? (
            <div className="flex items-center justify-center py-12">
              <Loader className="w-8 h-8 text-purple-500 animate-spin" />
            </div>
          ) : showCreateForm ? (
            // Create New List Form
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  List Name *
                </label>
                <input
                  type="text"
                  value={newListName}
                  onChange={(e) => setNewListName(e.target.value)}
                  placeholder="e.g., My Favorite Thrillers"
                  className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:border-purple-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Description (Optional)
                </label>
                <textarea
                  value={newListDescription}
                  onChange={(e) => setNewListDescription(e.target.value)}
                  placeholder="What's this list about?"
                  rows="3"
                  className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:border-purple-500 focus:outline-none resize-none"
                />
              </div>

              <div className="flex items-center gap-3 p-4 bg-gray-800/30 rounded-lg border border-gray-700/50">
                <input
                  type="checkbox"
                  id="isPrivate"
                  checked={isPrivate}
                  onChange={(e) => setIsPrivate(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-purple-600 focus:ring-purple-500 focus:ring-offset-gray-900"
                />
                <label
                  htmlFor="isPrivate"
                  className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer"
                >
                  <Lock className="w-4 h-4" />
                  Make this list private
                </label>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => {
                    setShowCreateForm(false);
                    setNewListName("");
                    setNewListDescription("");
                    setIsPrivate(false);
                  }}
                  className="flex-1 px-4 py-2.5 bg-gray-800 hover:bg-gray-700 text-white rounded-lg font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateList}
                  disabled={!newListName.trim()}
                  className="flex-1 px-4 py-2.5 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-700 disabled:text-gray-500 text-white rounded-lg font-medium transition-colors disabled:cursor-not-allowed"
                >
                  Create & Add Movie
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Create New List Button */}
              <button
                onClick={() => setShowCreateForm(true)}
                className="w-full flex items-center gap-3 p-4 rounded-lg bg-gradient-to-r from-purple-600/20 to-pink-600/20 border border-purple-500/30 hover:border-purple-500/50 transition-all group"
              >
                <div className="w-10 h-10 rounded-lg bg-purple-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Plus className="w-5 h-5 text-white" />
                </div>
                <span className="text-white font-semibold">
                  Create New List
                </span>
              </button>

              {/* Existing Lists */}
              {lists.length === 0 ? (
                <div className="text-center py-8 text-gray-400">
                  <p>No lists yet. Create your first list!</p>
                </div>
              ) : (
                lists.map((list) => {
                  const listId = list._id || list.id || list.listId;
                  const isAdded = addedToLists.has(listId);

                  return (
                    <button
                      key={listId}
                      onClick={() => !isAdded && handleAddToList(listId)}
                      disabled={isAdded}
                      className={`w-full flex items-center justify-between p-4 rounded-lg border transition-all ${
                        isAdded
                          ? "bg-emerald-600/10 border-emerald-500/30 cursor-default"
                          : "bg-gray-800/30 border-gray-700/50 hover:border-gray-600 hover:bg-gray-800/50"
                      }`}
                    >
                      <div className="flex items-center gap-3 flex-1 text-left">
                        <div
                          className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                            isAdded ? "bg-emerald-600" : "bg-gray-700"
                          }`}
                        >
                          {isAdded ? (
                            <Check className="w-5 h-5 text-white" />
                          ) : (
                            <Plus className="w-5 h-5 text-gray-300" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-white truncate">
                              {list.name}
                            </h3>
                            {list.isPrivate ? (
                              <Lock className="w-3 h-3 text-gray-400 flex-shrink-0" />
                            ) : (
                              <Globe className="w-3 h-3 text-gray-400 flex-shrink-0" />
                            )}
                          </div>
                          <p className="text-sm text-gray-400">
                            {list.movies?.length ?? list.movieCount ?? 0}{" "}
                            {(list.movies?.length ?? list.movieCount ?? 0) === 1
                              ? "movie"
                              : "movies"}
                          </p>
                        </div>
                      </div>
                      {isAdded && (
                        <span className="text-sm text-emerald-400 font-medium ml-2">
                          Added
                        </span>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SaveToListModal;
