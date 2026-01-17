import React from "react";
import { Edit3, MapPin, Share2 } from "lucide-react";

const Header = ({ user, setShowEditModal, setShowShareModal, stats }) => {
  return (
    <div className="relative mb-12 mt-4">
      <style>{`
        @keyframes profileFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
        }
        @keyframes statPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        @keyframes shimmerSlide {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .animate-profile-float {
          animation: profileFloat 4s ease-in-out infinite;
        }
        .animate-stat-pulse {
          animation: statPulse 2s ease-in-out infinite;
        }
      `}</style>

      {/* Main Header Card */}
      <div className="relative overflow-hidden">
        {/* Glassmorphic Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-white/[0.02] to-transparent backdrop-blur-2xl rounded-3xl"></div>

        {/* Border Gradient */}
        <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-red-600/20 via-rose-600/10 to-transparent opacity-50"></div>
        <div className="absolute inset-[1px] rounded-3xl bg-gradient-to-br from-gray-900/90 to-black/90 backdrop-blur-xl"></div>

        {/* Content */}
        <div className="relative p-8 md:p-10">
          <div className="flex flex-col md:flex-row gap-8 items-center md:items-start">
            {/* Profile Picture Section */}
            <div className="relative flex-shrink-0">
              {/* Animated Glow Ring */}
              <div className="absolute -inset-4 bg-gradient-to-r from-red-600 via-rose-600 to-red-600 rounded-full opacity-30 blur-2xl animate-profile-float"></div>

              {/* Profile Picture Container */}
              <div className="relative">
                <div className="w-32 h-32 md:w-40 md:h-40 rounded-full overflow-hidden border-4 border-white/10 shadow-2xl bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center relative group">
                  {user?.profilePic ? (
                    <img
                      className="w-full h-full object-cover"
                      src={user.profilePic}
                      alt={user.fullName || "Profile"}
                    />
                  ) : (
                    <span className="text-7xl font-cinzel font-bold bg-gradient-to-br from-red-500 via-rose-500 to-pink-500 bg-clip-text text-transparent">
                      {user?.fullName?.charAt(0).toUpperCase() || "U"}
                    </span>
                  )}

                  {/* Hover Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>

                {/* Edit Button */}
                <button
                  onClick={() => setShowEditModal(true)}
                  className="absolute bottom-0 right-0 p-3 bg-gradient-to-r from-red-600 to-rose-600 rounded-full shadow-xl hover:scale-110 hover:shadow-red-600/50 transition-all duration-300 border-2 border-white/20 group"
                >
                  <Edit3
                    size={18}
                    className="text-white group-hover:rotate-12 transition-transform duration-300"
                  />
                </button>
              </div>
            </div>

            {/* User Info Section */}
            <div className="flex-1 text-center md:text-left">
              {/* Name and Username */}
              <div className="mb-6">
                <div className="flex items-center justify-center md:justify-start gap-3 mb-2">
                  <h1 className="text-4xl md:text-5xl font-cinzel font-bold bg-gradient-to-r from-red-500 via-rose-500 to-pink-500 bg-clip-text text-transparent">
                    {user?.fullName}
                  </h1>
                </div>
                <p className="text-gray-400 font-montserrat text-base">
                  @{user?.username}
                  {user?.bio && <span className="mx-2">•</span>}
                  {user?.bio && (
                    <span className="text-gray-500">{user.bio}</span>
                  )}
                </p>
              </div>

              {/* Stats Grid - Horizontal */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                {stats.map((stat, idx) => {
                  const StatWrapper = stat.clickable ? "button" : "div";
                  return (
                    <StatWrapper
                      key={idx}
                      onClick={stat.onClick}
                      className={`group relative overflow-hidden ${
                        stat.clickable ? "cursor-pointer" : ""
                      }`}
                      type={stat.clickable ? "button" : undefined}
                    >
                      {/* Card Background */}
                      <div className="relative bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-sm rounded-2xl p-5 border border-white/10 hover:border-red-600/30 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-red-600/20">
                        {/* Shimmer Effect on Hover */}
                        <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/5 to-transparent"></div>

                        {/* Icon */}
                        <div className="flex justify-center md:justify-start mb-3">
                          <div className="p-2.5 bg-gradient-to-r from-red-600 to-rose-600 rounded-xl shadow-lg group-hover:shadow-red-600/50 transition-shadow duration-300">
                            <stat.icon size={20} className="text-white" />
                          </div>
                        </div>

                        {/* Value */}
                        <div className="text-3xl font-bold text-white font-cinzel mb-1 group-hover:text-red-400 transition-colors duration-300">
                          {stat.value}
                        </div>

                        {/* Label */}
                        <div className="text-xs text-gray-400 font-montserrat uppercase tracking-wider">
                          {stat.label}
                        </div>
                      </div>
                    </StatWrapper>
                  );
                })}
              </div>

              {/* Location and Interests Row */}
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mb-6">
                {/* Location */}
                {user?.location && (
                  <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-full border border-white/10">
                    <MapPin size={16} className="text-red-500" />
                    <span className="text-sm font-montserrat text-gray-300">
                      {user.location}
                    </span>
                  </div>
                )}

                {/* Interests */}
                {user?.interests && user.interests.length > 0 && (
                  <>
                    {user.interests.slice(0, 3).map((interest, idx) => (
                      <span
                        key={idx}
                        className="px-4 py-2 bg-gradient-to-r from-red-600/20 to-rose-600/20 border border-red-600/30 text-red-400 rounded-full text-xs font-montserrat font-medium hover:border-red-500/50 transition-colors duration-300"
                      >
                        {interest}
                      </span>
                    ))}
                    {user.interests.length > 3 && (
                      <span className="px-4 py-2 bg-white/5 border border-white/10 text-gray-400 rounded-full text-xs font-montserrat">
                        +{user.interests.length - 3} more
                      </span>
                    )}
                  </>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                <button
                  onClick={() => setShowEditModal(true)}
                  className="group relative px-6 py-3 bg-gradient-to-r from-red-600 to-rose-600 rounded-xl hover:from-red-700 hover:to-rose-700 transition-all duration-300 shadow-lg hover:shadow-red-600/50 font-montserrat font-semibold text-sm flex items-center gap-2 hover:scale-105 overflow-hidden"
                >
                  {/* Shimmer Effect */}
                  <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
                  <Edit3 size={16} className="relative z-10" />
                  <span className="relative z-10">Edit Profile</span>
                </button>

                <button
                  onClick={() => setShowShareModal(true)}
                  className="group relative px-6 py-3 bg-white/5 hover:bg-white/10 rounded-xl transition-all duration-300 border border-white/10 hover:border-white/20 font-montserrat font-semibold text-sm flex items-center gap-2 hover:scale-105 overflow-hidden"
                >
                  {/* Shimmer Effect */}
                  <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
                  <Share2 size={16} className="relative z-10" />
                  <span className="relative z-10">Share Profile</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Header;
