import React, { useState } from "react";
import { Star, Plus, Trash2, Heart } from "lucide-react";
import axios from "axios";
import { useDispatch } from "react-redux";
import { fetchFavorites } from "../../store/favouriteMoviesSlice";

const FavouriteFilms = ({ setShowAddFavoriteModal, favoriteFilms }) => {
  const dispatch = useDispatch();
  const [deletingId, setDeletingId] = useState(null);

  const removeFavorite = async (film) => {
    // film may contain movieId or id depending on shape
    const id =
      film?.movieId ?? film?.id ?? film?.movie_id ?? film?.movieId?.toString();
    if (!id) return;

    const token = localStorage.getItem("token");
    if (!token) {
      console.warn("No auth token - cannot remove favorite on server");
      return;
    }

    try {
      setDeletingId(id);
      const res = await axios.delete(`/user/favorites/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      console.log("remove favorite response:", res?.data);

      // refresh authoritative favorites from server
      dispatch(fetchFavorites());
    } catch (err) {
      console.error(
        "Error removing favorite:",
        err,
        err?.response?.data ?? null
      );
    } finally {
      setDeletingId(null);
    }
  };

  console.log("🎬 FavouriteFilms received:", favoriteFilms);

  return (
    <div className="relative group/fav">
      {/* Animated background glow */}
      <div className="absolute -inset-1 bg-gradient-to-r from-yellow-600 via-orange-600 to-red-600 rounded-3xl blur-xl opacity-20 group-hover/fav:opacity-30 transition-all duration-500 animate-pulse-slow"></div>

      <div className="relative bg-gradient-to-br from-gray-900/95 via-gray-800/95 to-gray-900/95 backdrop-blur-2xl rounded-3xl p-8 border border-yellow-500/20 shadow-2xl overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-yellow-500/10 to-transparent rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-orange-500/10 to-transparent rounded-full blur-3xl"></div>

        {/* Header */}
        <div className="relative flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-2xl blur-lg opacity-60 animate-pulse-slow"></div>
              <div className="relative p-3 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-2xl shadow-lg">
                <Star size={28} className="text-white" fill="currentColor" />
              </div>
            </div>
            <div>
              <h2 className="text-3xl font-cinzel font-bold bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400 bg-clip-text text-transparent">
                Favorite Films
              </h2>
              <p className="text-sm text-gray-400 font-montserrat mt-1">
                {favoriteFilms?.length || 0}{" "}
                {favoriteFilms?.length === 1 ? "movie" : "movies"}
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowAddFavoriteModal(true)}
            className="group/btn relative px-6 py-3 bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-500 hover:to-orange-500 rounded-xl transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-orange-500/50 overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover/btn:translate-x-[100%] transition-transform duration-700"></div>
            <div className="relative flex items-center gap-2">
              <Plus size={20} className="text-white" />
              <span className="text-white font-semibold font-montserrat">
                Add Movie
              </span>
            </div>
          </button>
        </div>

        {/* Content */}
        <div className="relative">
          {!favoriteFilms || favoriteFilms.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-4">
              <div className="relative mb-6">
                <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-full blur-2xl"></div>
                <div className="relative p-8 bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-full border border-yellow-500/20">
                  <Star size={64} className="text-yellow-500/40" />
                </div>
              </div>
              <h3 className="text-2xl font-cinzel font-bold text-gray-300 mb-3">
                No Favorites Yet
              </h3>
              <p className="text-gray-400 font-montserrat text-center max-w-md mb-6">
                Start building your collection of favorite films. Click the
                button above to add your first movie!
              </p>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></div>
                <span>Your cinematic journey begins here</span>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {favoriteFilms.map((film, idx) => {
                const id = film?.movieId ?? film?.id ?? idx;
                const isDeleting = String(deletingId) === String(id);
                return (
                  <div
                    key={id}
                    className="group/film relative overflow-hidden rounded-2xl cursor-pointer animate-slideInUp shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-105"
                    style={{ animationDelay: `${idx * 0.1}s` }}
                  >
                    {/* Poster Container */}
                    <div className="aspect-[2/3] relative bg-gradient-to-br from-gray-800 to-gray-900">
                      {/* Movie Poster */}
                      {film.posterUrl ? (
                        <img
                          src={film.posterUrl}
                          alt={film.movieTitle}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div
                          className={`w-full h-full bg-gradient-to-br ${
                            film.color || "from-gray-700 to-gray-900"
                          } flex items-center justify-center`}
                        >
                          <Star size={48} className="text-white/20" />
                        </div>
                      )}

                      {/* Gradient Overlay - appears on hover */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent opacity-0 group-hover/film:opacity-100 transition-opacity duration-300"></div>

                      {/* Top Actions */}
                      <div className="absolute top-3 left-3 right-3 flex items-start justify-between z-20 opacity-0 group-hover/film:opacity-100 transition-opacity duration-300">
                        {/* Favorite Badge */}
                        <div className="p-2 bg-yellow-500/90 backdrop-blur-sm rounded-lg shadow-lg">
                          <Heart
                            size={16}
                            className="text-white"
                            fill="currentColor"
                          />
                        </div>

                        {/* Delete Button */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (!isDeleting) removeFavorite(film);
                          }}
                          disabled={isDeleting}
                          className={`p-2 rounded-lg shadow-lg transition-all duration-300 hover:scale-110 ${
                            isDeleting
                              ? "bg-gray-700 text-gray-400 cursor-not-allowed"
                              : "bg-red-500/90 hover:bg-red-500 backdrop-blur-sm"
                          }`}
                        >
                          {isDeleting ? (
                            <svg
                              className="w-4 h-4 animate-spin text-white"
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
                          ) : (
                            <Trash2 size={16} className="text-white" />
                          )}
                        </button>
                      </div>

                      {/* Movie Info - slides up on hover */}
                      <div className="absolute bottom-0 left-0 right-0 p-4 z-10 transform translate-y-2 group-hover/film:translate-y-0 transition-transform duration-300">
                        <h4 className="font-bold text-base mb-1 text-white drop-shadow-2xl line-clamp-2 font-cinzel">
                          {film.movieTitle}
                        </h4>
                        <p className="text-sm text-gray-200 drop-shadow-lg font-montserrat">
                          {film.movieYear}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FavouriteFilms;
