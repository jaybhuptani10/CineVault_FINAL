import React from "react";
import { Edit3 } from "lucide-react";
const Header = ({ user, setShowEditModal, stats }) => {
  return (
    <div className="relative mb-12 group">
      <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 rounded-3xl blur opacity-25 group-hover:opacity-40 transition-all duration-500 animate-gradient-x"></div>

      <div className="relative bg-gradient-to-br from-gray-800/90 to-gray-900/90 backdrop-blur-xl rounded-3xl p-8 border border-gray-700/50 shadow-2xl overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-purple-500 via-pink-500 to-blue-500 animate-gradient-shift"></div>
        </div>

        <div className="relative flex flex-col md:flex-row items-center gap-8">
          {/* Enhanced Profile Picture */}
          <div className="relative">
            <div className="absolute -inset-4 bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500 rounded-full blur-xl opacity-75 transition-all duration-500 animate-spin-slow"></div>
            <div className="relative">
              <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white/30 shadow-2xl backdrop-blur-sm bg-gradient-to-br from-purple-600 via-pink-600 to-blue-600 flex items-center justify-center text-5xl font-bold animate-float">
                <img
                  className="w-full h-full object-cover"
                  src={user?.profilePic}
                  alt=""
                />
              </div>
              <button className="absolute bottom-0 right-0 p-2.5 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full shadow-lg hover:scale-110 transition-all duration-300 animate-bounce-slow border-2 border-white/20">
                <Edit3 size={18} />
              </button>
            </div>
          </div>

          {/* Enhanced Profile Info */}
          <div className="flex-1 text-center md:text-left">
            <h1 className="text-5xl font-bold mb-3 bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent animate-gradient-x">
              {user?.fullName}
            </h1>
            <p className="text-gray-400 mb-5 text-lg">
              Movie Enthusiast • Cinephile • Film Critic
            </p>
            <div className="flex flex-wrap gap-3 justify-center md:justify-start">
              <button
                onClick={() => setShowEditModal(true)}
                className="px-6 py-2.5 bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 rounded-full hover:from-purple-500 hover:via-pink-500 hover:to-purple-500 transition-all duration-300 shadow-lg hover:shadow-pink-500/50 hover:scale-105 font-medium animate-gradient-x"
              >
                Edit Profile
              </button>
              <button className="px-6 py-2.5 bg-gray-700/50 hover:bg-gray-600/50 rounded-full transition-all duration-300 border border-gray-600 hover:border-gray-500 font-medium">
                Share Profile
              </button>
            </div>
          </div>

          {/* Enhanced Stats with Animations */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full md:w-auto">
            {stats.map((stat, idx) => (
              <div
                key={idx}
                className="relative group/stat animate-slideInUp"
                style={{ animationDelay: `${idx * 0.1}s` }}
              >
                <div
                  className={`absolute -inset-1 bg-gradient-to-r ${stat.color} opacity-0 group-hover/stat:opacity-30 rounded-2xl blur-lg transition-all duration-500`}
                ></div>
                <div className="relative bg-gradient-to-br from-gray-800/90 to-gray-900/90 backdrop-blur-sm rounded-2xl p-5 border border-gray-700/50 hover:border-gray-600 transition-all duration-300 hover:scale-105 hover:-translate-y-1 shadow-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <div
                      className={`p-2 bg-gradient-to-r ${stat.color} rounded-lg`}
                    >
                      <stat.icon size={20} className="text-white" />
                    </div>
                  </div>
                  <div className="text-3xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                    {stat.value}
                  </div>
                  <div className="text-xs text-gray-400 font-medium mt-1">
                    {stat.label}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Header;
