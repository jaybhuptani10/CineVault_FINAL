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
  return (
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
          {favoriteFilms.map((film, idx) => {
            const id = film?.movieId ?? film?.id ?? idx;
            const isDeleting = String(deletingId) === String(id);
            return (
              <div
                key={id}
                className="group/film relative overflow-hidden rounded-xl cursor-pointer animate-slideInUp"
                style={{ animationDelay: `${idx * 0.1}s` }}
              >
                <div
                  className={`aspect-[2/3] bg-gradient-to-br ${film.color} flex items-end p-4 hover:scale-105 transition-all duration-500 shadow-lg hover:shadow-2xl`}
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent opacity-60 group-hover/film:opacity-80 transition-opacity duration-300">
                    <img src={film.posterUrl} alt={film.movieTitle} />
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!isDeleting) removeFavorite(film);
                    }}
                    disabled={isDeleting}
                    className={`absolute top-2 right-2 p-1.5 rounded-full opacity-0 group-hover/film:opacity-100 transition-all duration-300 hover:scale-110 ${
                      isDeleting
                        ? "bg-slate-700 text-gray-300 cursor-not-allowed"
                        : "bg-red-500/80 hover:bg-red-500"
                    }`}
                  >
                    {isDeleting ? (
                      <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24">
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
                      <Trash2 size={14} />
                    )}
                  </button>
                  <button className="absolute top-2 left-2 p-1.5 bg-white/20 backdrop-blur-sm rounded-full opacity-0 group-hover/film:opacity-100 transition-all duration-300">
                    <Heart size={14} className="text-red-400" />
                  </button>
                  <div className="relative z-10 transform translate-y-2 group-hover/film:translate-y-0 transition-transform duration-300">
                    <p className="font-bold text-sm mb-1">{film.movieTitle}</p>
                    <p className="text-xs text-gray-300">{film.movieYear}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default FavouriteFilms;
