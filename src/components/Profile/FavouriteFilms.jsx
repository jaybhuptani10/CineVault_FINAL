import React from "react";
import { Star, Plus, Trash2, Heart } from "lucide-react";
const FavouriteFilms = ({ setShowAddFavoriteModal, favoriteFilms }) => {
  console.log(favoriteFilms);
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
          {favoriteFilms.map((film, idx) => (
            <div
              key={idx}
              className="group/film relative overflow-hidden rounded-xl cursor-pointer animate-slideInUp"
              style={{ animationDelay: `${idx * 0.1}s` }}
            >
              <div
                className={`aspect-[2/3] bg-gradient-to-br ${film.color} flex items-end p-4 hover:scale-105 transition-all duration-500 shadow-lg hover:shadow-2xl`}
              >
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent opacity-60 group-hover/film:opacity-80 transition-opacity duration-300">
                  <img src={film.posterUrl} alt={film.movieTitle} />
                </div>
                <button className="absolute top-2 right-2 p-1.5 bg-red-500/80 hover:bg-red-500 rounded-full opacity-0 group-hover/film:opacity-100 transition-all duration-300 hover:scale-110">
                  <Trash2 size={14} />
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
          ))}
        </div>
      </div>
    </div>
  );
};

export default FavouriteFilms;
