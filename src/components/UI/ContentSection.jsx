import React from "react";
import MovieCard from "./MovieCard";

const ContentSection = ({
  title,
  icon: Icon,
  movies,
  layout = "grid",
  showViewAll = true,
}) => {
  const layouts = {
    grid: "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4 lg:gap-5",
    scroll:
      "flex gap-3 sm:gap-4 overflow-x-auto pb-4 scrollbar-hide snap-x snap-mandatory -mx-4 sm:-mx-6 lg:-mx-0 px-4 sm:px-6 lg:px-0",
    featured: "grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6",
    hero: "grid grid-cols-1 gap-4",
  };

  return (
    <div className="mb-8 sm:mb-10 lg:mb-12">
      <div className="flex items-center justify-between mb-4 sm:mb-6 px-4 sm:px-6 lg:px-0">
        <div className="flex items-center gap-2 sm:gap-3">
          {Icon && <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-purple-400" />}
          <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
            {title}
          </h2>
        </div>
        {/* {showViewAll && (
          <button className="text-purple-400 hover:text-purple-300 text-xs sm:text-sm font-semibold transition-colors hover:underline decoration-2 underline-offset-4">
            View All →
          </button>
        )} */}
      </div>
      <div className={layouts[layout]}>
        {movies.map((movie, index) => (
          <MovieCard
            key={movie.id || index}
            movie={movie}
            size={layout === "hero" ? "wide" : "default"}
            scrollLayout={layout === "scroll"}
          />
        ))}
      </div>
    </div>
  );
};

export default ContentSection;
