import React from "react";
import { Play, Star, Flame } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toggleInterest } from "../../store/interestSlice";

const MovieCard = ({ movie, size = "default", scrollLayout = false }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { myInterests = [] } = useSelector((state) => state.interest || {});

  const isInterested =
    Array.isArray(myInterests) &&
    myInterests.some((item) => String(item.tmdbMovieId) === String(movie.id));

  const handleInterestClick = (e) => {
    e.stopPropagation(); // Prevent navigation
    dispatch(toggleInterest({ movieId: movie.id, isInterested }));
  };

  const sizeClasses = {
    small: "aspect-[2/3]",
    default: "aspect-[2/3]",
    large: "aspect-[16/9]",
    wide: "aspect-[21/9]",
  };

  // For scroll layout, use fixed width instead of aspect ratio
  const scrollWidthClass = scrollLayout
    ? "w-40 sm:w-48 md:w-56 flex-shrink-0"
    : "";

  return (
    <div
      className={`group cursor-pointer transform transition-all duration-300 hover:scale-105 hover:z-10 snap-start ${scrollWidthClass}`}
      onClick={() => navigate(`/movie/${movie.id}`)}
    >
      <div
        className={`relative ${
          scrollLayout ? "aspect-[2/3]" : sizeClasses[size]
        } rounded-lg sm:rounded-xl overflow-hidden shadow-xl hover:shadow-2xl hover:shadow-purple-500/30 transition-all`}
      >
        {/* Image */}
        <img
          src={movie.image}
          alt={movie.title}
          className="w-full h-full object-cover"
          loading="lazy"
        />

        {/* Gradient Overlay */}
        <div
          className={`absolute inset-0 bg-gradient-to-t ${movie.gradient} opacity-20 group-hover:opacity-40 transition-opacity`}
        ></div>

        {/* Hover Overlay with Play Button */}
        <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <div className="bg-white/20 backdrop-blur-sm rounded-full p-3 sm:p-4 transform scale-0 group-hover:scale-100 transition-transform duration-300">
            <Play className="w-6 h-6 sm:w-8 sm:h-8" fill="white" />
          </div>
        </div>

        {/* Content */}
        <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4 bg-gradient-to-t from-black via-black/90 to-transparent">
          {movie.rating && movie.rating !== "N/A" && (
            <div className="flex items-center gap-1 mb-1 sm:mb-2">
              <Star
                className="w-3 h-3 sm:w-4 sm:h-4 text-yellow-400"
                fill="currentColor"
              />
              <span className="text-xs sm:text-sm font-semibold">
                {movie.rating}
              </span>
            </div>
          )}
          <h3 className="font-bold text-sm sm:text-base mb-0.5 sm:mb-1 line-clamp-2">
            {movie.title}
          </h3>
          <p className="text-[10px] sm:text-xs text-gray-300 line-clamp-1">
            {movie.subtitle}
          </p>
        </div>

        {/* Badge */}
        {movie.badge && (
          <div className="absolute top-2 right-2 sm:top-3 sm:right-3 bg-gradient-to-r from-red-600 to-red-500 text-white text-[10px] sm:text-xs font-bold px-2 py-1 rounded shadow-lg backdrop-blur-sm">
            {movie.badge}
          </div>
        )}

        {/* Interest Button (Top Left) */}
        <div
          className="absolute top-2 left-2 sm:top-3 sm:left-3 z-20 cursor-pointer group/flame"
          onClick={handleInterestClick}
          title={isInterested ? "Remove Interest" : "I'm Interested"}
        >
          <div
            className={`p-1.5 sm:p-2 rounded-full backdrop-blur-md shadow-lg transition-all duration-300 ${
              isInterested
                ? "bg-orange-500 text-white shadow-orange-500/50"
                : "bg-black/40 text-gray-300 hover:bg-orange-500/20 hover:text-orange-400 border border-white/10"
            }`}
          >
            <Flame
              className={`w-3.5 h-3.5 sm:w-4 sm:h-4 transition-all duration-300 ${
                isInterested ? "fill-current" : "group-hover/flame:scale-110"
              }`}
            />
          </div>
        </div>

        {/* Cinematic Glow Effect */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-1/2 bg-gradient-to-b from-purple-500/20 to-transparent blur-xl"></div>
        </div>
      </div>
    </div>
  );
};

export default MovieCard;
