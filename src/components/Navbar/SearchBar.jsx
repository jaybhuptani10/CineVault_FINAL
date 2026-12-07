import React, { useState, useEffect, useRef } from "react";
import { Search, X, Film, Tv, User, Folder } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { searchTMDB } from "../../services/TmdbService.js"; // ✅ use your service file
import {
  logSearch,
  logSearchClick,
  getRecentSearches,
} from "../../services/searchHistoryService.js";

const SearchModal = ({ isOpen, onClose, onNavigate }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [recentSearches, setRecentSearches] = useState([]);
  const inputRef = useRef(null);

  const filters = [
    { id: "all", label: "All", icon: Search },
    { id: "movie", label: "Movies", icon: Film },
    { id: "tv", label: "TV Shows", icon: Tv },
    { id: "person", label: "People", icon: User },
    { id: "collection", label: "Collections", icon: Folder },
  ];

  // 🕒 Debounce search
  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedQuery(searchQuery.trim());
    }, 400);
    return () => clearTimeout(timeout);
  }, [searchQuery]);

  // 🔍 Fetch results
  useEffect(() => {
    const fetchResults = async () => {
      if (!debouncedQuery) {
        setResults([]);
        setSelectedIndex(-1);
        return;
      }

      setLoading(true);
      // Removed logSearch from here
      // ✅ Use your reusable search function
      const data = await searchTMDB(debouncedQuery);

      // Optional: filter results locally based on selectedFilter
      const filtered =
        selectedFilter === "all"
          ? data
          : data.filter((item) => item.media_type === selectedFilter);

      setResults(filtered);
      setLoading(false);
      setSelectedIndex(-1);
    };

    fetchResults();
  }, [debouncedQuery, selectedFilter]);

  // 🎯 Focus input when modal opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100);
      setSearchQuery("");
      setResults([]);
      setSelectedIndex(-1);
      // Fetch recent searches
      getRecentSearches()
        .then((res) => setRecentSearches(res.data.searches || []))
        .catch(() => setRecentSearches([]));
    }
  }, [isOpen]);

  // 🎹 Keyboard navigation
  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
      return;
    }

    if (!results.length) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < results.length - 1 ? prev + 1 : prev));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : -1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (selectedIndex >= 0) {
        handleSelect(results[selectedIndex]);
      } else if (debouncedQuery) {
        logSearch(debouncedQuery);
      }
    }
  };

  // 🚀 On item select
  const handleSelect = (item) => {
    logSearchClick({
      query: debouncedQuery,
      item,
    });

    if (item.media_type === "movie") onNavigate(`/movie/${item.id}`);
    else if (item.media_type === "tv") onNavigate(`/tv/${item.id}`);
    else if (item.media_type === "person") onNavigate(`/person/${item.id}`);
    else if (item.media_type === "collection")
      onNavigate(`/collection/${item.id}`);

    onClose();
  };

  const getImageUrl = (item) => {
    const imagePath = item.poster_path || item.profile_path;
    return imagePath
      ? `https://image.tmdb.org/t/p/w92${imagePath}`
      : "https://via.placeholder.com/50x75?text=?";
  };

  const getItemTitle = (item) => item.title || item.name || "Unknown";

  const getItemSubtitle = (item) => {
    if (item.media_type === "person")
      return item.known_for_department || "Person";
    return item.release_date || item.first_air_date || item.media_type;
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-start justify-center pt-20 px-4"
      onClick={onClose}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm animate-fadeIn" />

      {/* Modal */}
      <div
        className="relative w-full max-w-3xl bg-gradient-to-br from-gray-900/95 to-black/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/10 animate-slideDown"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center gap-4 mb-4">
            <div className="relative flex-1">
              <Search
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                size={20}
              />
              <input
                ref={inputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Search for movies, shows, people, or collections..."
                className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all"
              />
            </div>
            <button
              onClick={onClose}
              className="p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-all group"
              aria-label="Close search"
            >
              <X
                className="text-gray-400 group-hover:text-white transition-colors"
                size={20}
              />
            </button>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-2">
            {filters.map((filter) => {
              const Icon = filter.icon;
              const isSelected = selectedFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  onClick={() => setSelectedFilter(filter.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                    isSelected
                      ? "bg-purple-600 text-white shadow-lg shadow-purple-500/30"
                      : "bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon size={16} />
                  <span className="text-sm font-medium">{filter.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Results */}
        <div className="max-h-[500px] overflow-y-auto p-4">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="flex flex-col items-center gap-3">
                <div className="w-8 h-8 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
                <p className="text-gray-400 text-sm">Searching...</p>
              </div>
            </div>
          ) : !searchQuery ? (
            recentSearches.length > 0 ? (
              <div className="space-y-2">
                <h3 className="text-gray-300 text-sm font-medium mb-3">
                  Recent Searches
                </h3>
                {recentSearches.slice(0, 5).map((search, index) => (
                  <div
                    key={index}
                    onClick={() => {
                      logSearch(search.query);
                      setSearchQuery(search.query);
                    }}
                    className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 cursor-pointer transition-all"
                  >
                    <Search className="text-gray-500" size={16} />
                    <span className="text-gray-300">{search.query}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Search className="text-gray-600 mb-3" size={48} />
                <p className="text-gray-400 text-lg font-medium mb-1">
                  Start typing to search
                </p>
                <p className="text-gray-500 text-sm">
                  Find movies, TV shows, people, and collections
                </p>
              </div>
            )
          ) : results.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mb-3">
                <X className="text-gray-500" size={32} />
              </div>
              <p className="text-gray-400 text-lg font-medium mb-1">
                No results found
              </p>
              <p className="text-gray-500 text-sm">
                Try different keywords or filters
              </p>
            </div>
          ) : (
            <div className="grid gap-2">
              {results.map((item, index) => (
                <div
                  key={`${item.media_type}-${item.id}`}
                  onClick={() => handleSelect(item)}
                  className={`flex items-center gap-4 p-3 rounded-xl cursor-pointer transition-all ${
                    index === selectedIndex
                      ? "bg-purple-600/20 border-2 border-purple-500/50 scale-[1.02]"
                      : "bg-white/5 border-2 border-transparent hover:bg-white/10 hover:border-white/10"
                  }`}
                >
                  <img
                    src={getImageUrl(item)}
                    alt={getItemTitle(item)}
                    className="w-12 h-16 object-cover rounded-lg shadow-lg"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-white truncate">
                      {getItemTitle(item)}
                    </h4>
                    <p className="text-sm text-gray-400 capitalize">
                      {getItemSubtitle(item)}
                    </p>
                  </div>
                  <span className="px-3 py-1 bg-white/10 rounded-full text-xs font-medium text-gray-300 capitalize">
                    {item.media_type}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ✅ Main Search Trigger
const SearchBar = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const navigate = useNavigate();
  const isMac =
    typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);

  // ⌨️ Ctrl/⌘ + K opens search from anywhere
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsModalOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <button
        onClick={() => setIsModalOpen(true)}
        className="group relative z-10 flex h-10 items-center gap-2 rounded-full border border-white/10 bg-white/5 px-2.5 text-gray-400 backdrop-blur-md transition-all duration-300 hover:border-white/20 hover:bg-white/10 hover:text-white lg:w-64 lg:px-4 cursor-pointer"
        aria-label="Search films and people"
      >
        <Search size={18} className="shrink-0 text-white transition-transform group-hover:scale-110" />
        <span className="hidden flex-1 text-left text-sm lg:inline">
          Search films, people…
        </span>
        <kbd className="hidden rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 font-sans text-[11px] text-gray-400 lg:inline">
          {isMac ? "⌘K" : "Ctrl K"}
        </kbd>
      </button>

      <SearchModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onNavigate={(path) => navigate(path)}
      />

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
        .animate-slideDown {
          animation: slideDown 0.3s ease-out;
        }
      `}</style>
    </>
  );
};

export default SearchBar;
