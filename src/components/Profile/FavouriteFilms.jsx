import React, { useState } from "react";
import { Star, Plus, Trash2, Heart, Film } from "lucide-react";
import axios from "axios";
import { useDispatch } from "react-redux";
import { fetchFavorites } from "../../store/favouriteMoviesSlice";
import { useNavigate } from "react-router-dom";

const FavouriteFilms = ({ setShowAddFavoriteModal, favoriteFilms }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [deletingId, setDeletingId] = useState(null);

  const removeFavorite = async (film) => {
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
    <div>
      {!favoriteFilms || favoriteFilms.length === 0 ? (
        <div className="bg-[#1a1a1a] rounded-2xl border border-gray-800 p-16 text-center">
          <Heart className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 text-lg font-medium">No favorites yet</p>
          <p className="text-gray-500 text-sm mt-2 mb-6">
            Add movies to your favorites to see them here
          </p>
          <button
            onClick={() => setShowAddFavoriteModal(true)}
            className="inline-flex items-center gap-2 px-6 py-3 bg-white text-black rounded-lg font-semibold hover:bg-gray-200 transition-all"
          >
            <Plus size={20} />
            Add Favorite
          </button>
        </div>
      ) : (
        <div>
          {/* Add Button */}
          <div className="mb-6 flex justify-end">
            <button
              onClick={() => setShowAddFavoriteModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-white text-black rounded-lg font-semibold hover:bg-gray-200 transition-all"
            >
              <Plus size={18} />
              Add Movie
            </button>
          </div>

          {/* Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {favoriteFilms.map((film, idx) => {
              const id = film?.movieId ?? film?.id ?? idx;
              const isDeleting = String(deletingId) === String(id);

              return (
                <div key={id} className="group relative">
                  {/* Poster */}
                  <div
                    onClick={() => navigate(`/details/${film.movieId}`)}
                    className="relative aspect-[2/3] rounded-lg overflow-hidden bg-gray-900 mb-2 cursor-pointer"
                  >
                    {film.posterUrl ? (
                      <img
                        src={film.posterUrl}
                        alt={film.movieTitle}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gray-800">
                        <Film className="w-12 h-12 text-gray-600" />
                      </div>
                    )}

                    {/* Overlay on hover */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="absolute top-2 right-2">
                        <Heart className="w-5 h-5 text-red-500 fill-red-500" />
                      </div>
                      <div className="absolute top-2 left-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (!isDeleting) removeFavorite(film);
                          }}
                          disabled={isDeleting}
                          className={`p-2 rounded-lg shadow-lg transition-all ${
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
                    </div>
                  </div>

                  {/* Title */}
                  <h3 className="text-sm font-medium truncate text-gray-300 group-hover:text-white transition-colors cursor-default">
                    {film.movieTitle}
                  </h3>
                  {film.movieYear && (
                    <p className="text-xs text-gray-500 cursor-default">
                      {film.movieYear}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default FavouriteFilms;
