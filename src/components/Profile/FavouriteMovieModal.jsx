import React, { useState, useEffect } from "react";
import { Search, X, Plus, Star, Film, User } from "lucide-react";
import axios from "axios";
import { searchTMDB } from "../../services/TmdbService";
import { fetchUserProfile } from "../../store/authSlice";
import { fetchFavorites } from "../../store/favouriteMoviesSlice";
import { useDispatch, useSelector } from "react-redux";
import { ToastContainer, toast } from "react-toastify";
// Controlled modal component. Use `isOpen` and `onClose` from parent.
const FavoriteMovieModal = ({
  isOpen,
  onClose,
  onAddFavorite,
  existingFavorites = [],
}) => {
  const dispatch = useDispatch();
  const auth = useSelector((state) => state.auth);
  useEffect(() => {
    const token = localStorage.getItem("token");
    // If a token exists and we don't already have a user in store, fetch profile
    if (token && !auth?.user) {
      dispatch(fetchUserProfile());
    }
    // only run on mount or when auth.user changes
  }, [dispatch, auth?.user]);

  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [favorites, setFavorites] = useState(existingFavorites || []);
  const [remoteResults, setRemoteResults] = useState([]);
  const [addingId, setAddingId] = useState(null);
  useEffect(() => {
    // Debounced TMDB search when modal is open and query changes
    const controller = new AbortController();

    const searchMovies = async (query) => {
      if (!query) {
        setRemoteResults([]);
        return;
      }

      setIsSearching(true);
      try {
        const rawResults = await searchTMDB(query);

        // Filter to movies only and transform
        const results = rawResults
          .filter((r) => r.media_type === "movie")
          .map((r) => ({
            id: r.id,
            title: r.title || r.name,
            year: (r.release_date || "").split("-")[0] || "N/A",
            poster: r.poster_path
              ? `https://image.tmdb.org/t/p/w500${r.poster_path}`
              : null,
            rating: r.vote_average ? r.vote_average.toFixed(1) : undefined,
          }));

        setRemoteResults(results);
        console.log("TMDB search results:", results);
      } catch (err) {
        if (err.name !== "CanceledError" && err.name !== "AbortError") {
          console.error("TMDB search error:", err);
        }
      } finally {
        setIsSearching(false);
      }
    };

    const timer = setTimeout(() => {
      if (isOpen && searchQuery.length > 0) searchMovies(searchQuery);
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery, isOpen]);
  // Mock movie search results
  const searchResults = [];

  useEffect(() => {
    // sync favorites when existingFavorites changes
    setFavorites(existingFavorites || []);
  }, [existingFavorites]);

  useEffect(() => {
    if (!isOpen) {
      setSearchQuery("");
      setIsSearching(false);
    }
  }, [isOpen]);

  const handleSearch = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    // isSearching is managed by the debounce effect, not here
  };

  const addToFavorites = async (movie) => {
    // avoid duplicates
    if (favorites.find((fav) => String(fav.id) === String(movie.id))) return;

    setAddingId(movie.id);
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        // Fallback when not logged in
        setFavorites((prev) =>
          prev.find((f) => String(f.id) === String(movie.id))
            ? prev
            : [...prev, movie]
        );
        if (typeof onAddFavorite === "function") onAddFavorite(movie);
        return;
      }

      // Call the correct favorites API endpoint
      const res = await axios.post(
        `/user/favorites`,
        {
          movieId: String(movie.id),
          movieTitle: movie.title,
          posterUrl: movie.poster || "",
          movieYear: movie.year || "",
          color: "from-blue-600 to-purple-600", // Default color
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      console.log("Favourite added:", res.data);
      toast.success("Added to favourites ❤️");

      // Refresh favorites from server
      dispatch(fetchFavorites());

      // Update local state
      setFavorites((prev) =>
        prev.find((f) => String(f.id) === String(movie.id))
          ? prev
          : [...prev, movie]
      );

      // Call parent callback
      if (typeof onAddFavorite === "function") onAddFavorite(movie);
    } catch (error) {
      console.error("Error adding favorite movie:", error);
      toast.error(error.response?.data?.error || "Failed to add favourite ❌");
    } finally {
      setAddingId(null);
    }
  };

  const filteredResults =
    searchQuery.length > 0
      ? searchResults.filter((movie) =>
          movie.title.toLowerCase().includes(searchQuery.toLowerCase())
        )
      : [];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl w-full max-w-2xl max-h-[80vh] overflow-hidden shadow-2xl border border-slate-700/50 animate-slideUp">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-700/50">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-orange-500 to-orange-600 p-2.5 rounded-xl">
              <Film className="w-5 h-5 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-white">
              Add Favorite Movie
            </h3>
          </div>
          <button
            onClick={() => {
              if (typeof onClose === "function") onClose();
              setSearchQuery("");
            }}
            className="text-gray-400 hover:text-white transition-colors p-2 hover:bg-slate-700/50 rounded-xl"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Search Input */}
        <div className="p-6 border-b border-slate-700/50">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search for a movie..."
              value={searchQuery}
              onChange={handleSearch}
              className="w-full bg-slate-900/50 border border-slate-700 rounded-2xl pl-12 pr-4 py-4 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
              autoFocus
            />
          </div>
        </div>

        {/* Search Results */}
        <div className="p-6 overflow-y-auto max-h-[50vh]">
          {isSearching ? (
            <div className="text-center py-12">
              <div className="animate-spin w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full mx-auto mb-4" />
              <p className="text-gray-400">Searching...</p>
            </div>
          ) : !searchQuery || searchQuery.length === 0 ? (
            <div className="text-center py-12">
              <div className="bg-slate-800/50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-10 h-10 text-gray-500" />
              </div>
              <p className="text-gray-400 text-lg">
                Start typing to search movies
              </p>
            </div>
          ) : remoteResults.length === 0 ? (
            <div className="text-center py-12">
              <div className="bg-slate-800/50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Film className="w-10 h-10 text-gray-500" />
              </div>
              <p className="text-gray-400 text-lg">No movies found</p>
              <p className="text-gray-500 text-sm mt-2">
                Try a different search term
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {remoteResults.map((movie) => {
                const isAdded = favorites.some(
                  (fav) => String(fav.id) === String(movie.id)
                );
                return (
                  <div
                    key={movie.id}
                    className="flex items-center gap-4 p-4 bg-slate-800/40 hover:bg-slate-800/60 rounded-2xl transition-all duration-300 border border-slate-700/30 hover:border-slate-600/50 group"
                  >
                    <div className="w-16 h-24 rounded-xl flex-shrink-0 shadow-lg">
                      <img src={movie.poster} alt={movie.title} />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-white font-semibold text-lg mb-1">
                        {movie.title}
                      </h4>
                      <div className="flex items-center gap-3 text-sm">
                        <span className="text-gray-400">{movie.year}</span>
                        <span className="flex items-center gap-1 text-yellow-500">
                          <Star className="w-4 h-4" fill="currentColor" />
                          {movie.rating}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        if (!isAdded && addingId !== movie.id)
                          addToFavorites(movie);
                      }}
                      disabled={isAdded || addingId === movie.id}
                      className={`${
                        isAdded || addingId === movie.id
                          ? "bg-slate-700 text-gray-500 cursor-not-allowed"
                          : "bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white hover:shadow-lg hover:shadow-orange-500/30"
                      } p-3 rounded-xl transition-all duration-300 flex-shrink-0 flex items-center justify-center`}
                    >
                      {addingId === movie.id ? (
                        <svg
                          className="w-5 h-5 animate-spin text-white"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                            fill="none"
                          />
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                          />
                        </svg>
                      ) : isAdded ? (
                        <span className="text-sm font-medium px-2">Added</span>
                      ) : (
                        <Plus className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fadeIn { animation: fadeIn 0.2s ease-out; }
        .animate-slideUp { animation: slideUp 0.3s ease-out; }
      `}</style>
    </div>
  );
};

export default FavoriteMovieModal;
