import React, { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

const Slider = ({ movies = [], loading = false }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const itemsPerView = 6;

  const nextSlide = () => {
    if (!loading && movies.length > 0) {
      const maxIndex = Math.max(0, movies.length - itemsPerView);
      setCurrentIndex((prev) => Math.min(prev + 1, maxIndex));
    }
  };

  const prevSlide = () => {
    if (!loading && movies.length > 0) {
      setCurrentIndex((prev) => Math.max(prev - 1, 0));
    }
  };

  // Loading skeleton component
  const LoadingSkeleton = () => (
    <div
      className="flex-none animate-pulse"
      style={{ width: `${100 / itemsPerView}%` }}
    >
      <div className="aspect-[2/3] bg-gray-700 mx-0.5"></div>
    </div>
  );

  // Show loading skeletons if loading
  if (loading || movies.length === 0) {
    return (
      <div className="w-full bg-gray-900">
        <div className="relative">
          <div className="overflow-hidden">
            <div className="flex gap-1">
              {Array.from({ length: itemsPerView }, (_, index) => (
                <LoadingSkeleton key={index} />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const canGoNext = currentIndex < movies.length - itemsPerView;
  const canGoPrev = currentIndex > 0;

  return (
    <div className="w-full ">
      <div className="relative">
        <div className="overflow-hidden">
          <div
            className="flex gap-1 transition-transform duration-300"
            style={{
              transform: `translateX(-${currentIndex * (100 / itemsPerView)}%)`,
            }}
          >
            {movies.map((movie) => (
              <Link
                key={movie.id}
                to={`/movie/${movie.id}`}
                className="flex-none hover:scale-105 transition-transform duration-200 cursor-pointer"
                style={{ width: `calc(${100 / itemsPerView}% - 4px)` }}
              >
                <div className="aspect-[2/3] bg-gray-800 overflow-hidden rounded-lg">
                  {movie.poster_path ? (
                    <img
                      src={`https://image.tmdb.org/t/p/w342${movie.poster_path}`}
                      alt={movie.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.src =
                          "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjMwMCIgdmlld0JveD0iMCAwIDIwMCAzMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMzAwIiBmaWxsPSIjMzc0MTUxIi8+CjxwYXRoIGQ9Ik03NSAxMjVIMTI1VjE3NUg3NVYxMjVaIiBmaWxsPSIjNkI3Mjg0Ii8+Cjwvc3ZnPgo=";
                      }}
                    />
                  ) : (
                    <div className="w-full h-full bg-gray-700 flex items-center justify-center">
                      <span className="text-gray-400 text-xs">
                        {movie.title}
                      </span>
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </div>

        {canGoPrev && (
          <button
            onClick={prevSlide}
            className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 hover:bg-opacity-70 text-white p-1 rounded-full z-10"
          >
            <ChevronLeft size={16} />
          </button>
        )}

        {canGoNext && (
          <button
            onClick={nextSlide}
            className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 hover:bg-opacity-70 text-white p-1 rounded-full z-10"
          >
            <ChevronRight size={16} />
          </button>
        )}
      </div>
    </div>
  );
};

export default Slider;
