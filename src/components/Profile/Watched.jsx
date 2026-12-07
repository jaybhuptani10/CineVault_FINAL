import React from "react";
import { Film, Star } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { titlePath } from "../../utils/media";

const Watched = ({ activeFilmTab, movies = [] }) => {
  const navigate = useNavigate();

  // Filter movies based on active tab
  const filteredMovies =
    activeFilmTab === "all"
      ? movies
      : movies.filter((movie) => movie.rating === activeFilmTab);

  return (
    <div>
      {filteredMovies.length === 0 ? (
        <div className="bg-[#1a1a1a] rounded-2xl border border-gray-800 p-16 text-center">
          <Film className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 text-lg font-medium">No films yet</p>
          <p className="text-gray-500 text-sm mt-2">
            {activeFilmTab === "all"
              ? "Start watching movies to see them here"
              : `No ${activeFilmTab} movies yet`}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filteredMovies.map((movie, idx) => (
            <div
              key={movie.movieId || idx}
              onClick={() => navigate(titlePath(movie.movieId))}
              className="group cursor-pointer"
            >
              <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-gray-900 mb-2">
                <img
                  src={movie.poster}
                  alt={movie.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="absolute bottom-0 left-0 right-0 p-3">
                    {movie.rating && (
                      <span
                        className={`inline-block px-2 py-1 rounded text-xs font-semibold ${
                          movie.rating === "perfection"
                            ? "bg-purple-600"
                            : movie.rating === "go-for-it"
                            ? "bg-green-600"
                            : movie.rating === "time-pass"
                            ? "bg-yellow-600"
                            : "bg-red-600"
                        }`}
                      >
                        {movie.rating === "perfection"
                          ? "Perfection"
                          : movie.rating === "go-for-it"
                          ? "Go For It"
                          : movie.rating === "time-pass"
                          ? "Timepass"
                          : "Skip"}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <h3 className="text-sm font-medium truncate text-gray-300 group-hover:text-white transition-colors cursor-default">
                {movie.title}
              </h3>
              {movie.releaseYear && (
                <p className="text-xs text-gray-500 cursor-default">
                  {movie.releaseYear}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Watched;
