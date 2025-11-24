import React from "react";
import {
  Star,
  Play,
  Calendar,
  Clock,
  Globe,
  Heart,
  Eye,
  Edit3,
  BookmarkPlus,
  ChevronRight,
  Users,
  Camera,
  Award,
} from "lucide-react";

const MovieDetailsSkeleton = () => {
  const tabs = [
    { id: "overview", label: "Overview", icon: Award },
    { id: "cast", label: "Cast", icon: Users },
    { id: "watch", label: "Watch", icon: Play },
    { id: "media", label: "Media", icon: Camera },
    { id: "recommendations", label: "More", icon: ChevronRight },
  ];

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Hero Section Skeleton */}
      <div className="relative h-[600px] bg-gradient-to-b from-gray-900 to-black">
        {/* Background skeleton */}
        <div className="absolute inset-0 bg-gradient-to-r from-gray-800 to-gray-700 animate-pulse" />

        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />

        {/* Content */}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-end pb-12">
          <div className="flex flex-col md:flex-row gap-8 w-full">
            {/* Poster skeleton */}
            <div className="w-64 h-96 bg-gray-700 rounded-xl animate-pulse shadow-2xl" />

            {/* Info skeleton */}
            <div className="flex-1 space-y-6">
              {/* Title */}
              <div className="space-y-3">
                <div className="h-12 bg-gray-700 rounded-lg animate-pulse w-3/4" />
                <div className="flex gap-4">
                  <div className="h-6 bg-gray-700 rounded animate-pulse w-24" />
                  <div className="h-6 bg-gray-700 rounded animate-pulse w-32" />
                  <div className="h-6 bg-gray-700 rounded animate-pulse w-20" />
                </div>
              </div>

              {/* Rating */}
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <div className="w-16 h-16 rounded-full bg-gray-700 animate-pulse" />
                </div>
                <div className="space-y-2">
                  <div className="h-4 bg-gray-700 rounded animate-pulse w-32" />
                  <div className="h-4 bg-gray-700 rounded animate-pulse w-24" />
                </div>
              </div>

              {/* Genres */}
              <div className="flex gap-2">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-8 w-24 bg-gray-700 rounded-full animate-pulse"
                  />
                ))}
              </div>

              {/* Overview */}
              <div className="space-y-2">
                <div className="h-4 bg-gray-700 rounded animate-pulse w-full" />
                <div className="h-4 bg-gray-700 rounded animate-pulse w-full" />
                <div className="h-4 bg-gray-700 rounded animate-pulse w-3/4" />
              </div>

              {/* Action buttons */}
              <div className="flex gap-3">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="h-12 w-32 bg-gray-700 rounded-lg animate-pulse"
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Section */}
      <div className="bg-gradient-to-b from-black to-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Tab Navigation Skeleton */}
          <div className="flex gap-1 mb-8 bg-white/5 backdrop-blur-sm rounded-xl p-2 overflow-x-auto">
            {tabs.map((tab) => {
              const IconComponent = tab.icon;
              return (
                <div
                  key={tab.id}
                  className="flex items-center gap-2 px-4 py-3 rounded-lg bg-white/5 animate-pulse min-w-[120px]"
                >
                  <IconComponent className="w-4 h-4 text-gray-600" />
                  <div className="h-4 bg-gray-700 rounded w-16" />
                </div>
              );
            })}
          </div>

          {/* Tab Content Skeleton */}
          <div className="bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 p-6 lg:p-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Main content area */}
              <div className="lg:col-span-2 space-y-6">
                <div>
                  <div className="h-8 bg-gray-700 rounded animate-pulse w-48 mb-6" />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {[1, 2, 3, 4].map((i) => (
                      <div
                        key={i}
                        className="bg-gradient-to-br from-gray-800/40 to-gray-700/40 rounded-xl p-6 border border-gray-700/50"
                      >
                        <div className="h-4 bg-gray-700 rounded animate-pulse w-24 mb-3" />
                        <div className="h-8 bg-gray-600 rounded animate-pulse w-32" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                {/* Keywords */}
                <div>
                  <div className="h-8 bg-gray-700 rounded animate-pulse w-32 mb-4" />
                  <div className="flex flex-wrap gap-2">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                      <div
                        key={i}
                        className="h-8 w-20 bg-gray-700 rounded-full animate-pulse"
                      />
                    ))}
                  </div>
                </div>

                {/* Production */}
                <div>
                  <div className="h-8 bg-gray-700 rounded animate-pulse w-32 mb-4" />
                  <div className="space-y-3">
                    {[1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className="flex items-center gap-3 p-3 bg-white/5 rounded-lg border border-white/10"
                      >
                        <div className="w-8 h-8 bg-gray-700 rounded-full animate-pulse" />
                        <div className="h-4 bg-gray-700 rounded animate-pulse flex-1" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Recommendations Section Skeleton */}
        <div className="py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg animate-pulse" />
                <div className="space-y-2">
                  <div className="h-8 bg-gray-700 rounded animate-pulse w-64" />
                  <div className="h-4 bg-gray-700 rounded animate-pulse w-48" />
                </div>
              </div>
              <div className="h-1 w-full bg-gradient-to-r from-transparent via-purple-500/50 to-transparent rounded-full" />
            </div>

            {/* Movie cards skeleton */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="space-y-3">
                  <div className="aspect-[2/3] bg-gray-700 rounded-xl animate-pulse" />
                  <div className="h-4 bg-gray-700 rounded animate-pulse w-full" />
                  <div className="h-3 bg-gray-700 rounded animate-pulse w-3/4" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section Skeleton */}
      <div className="bg-gradient-to-b from-gray-900 to-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 p-6 lg:p-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Star className="w-6 h-6 text-yellow-400" />
                <div className="h-8 bg-gray-700 rounded animate-pulse w-32" />
              </div>
              <div className="h-6 bg-gray-700 rounded-full animate-pulse w-24" />
            </div>

            <div className="space-y-6">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="bg-gradient-to-r from-white/5 to-white/10 rounded-xl p-6 border border-white/10"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full animate-pulse" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-700 rounded animate-pulse w-32" />
                      <div className="h-3 bg-gray-700 rounded animate-pulse w-24" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="h-4 bg-gray-700 rounded animate-pulse w-full" />
                    <div className="h-4 bg-gray-700 rounded animate-pulse w-full" />
                    <div className="h-4 bg-gray-700 rounded animate-pulse w-3/4" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MovieDetailsSkeleton;
