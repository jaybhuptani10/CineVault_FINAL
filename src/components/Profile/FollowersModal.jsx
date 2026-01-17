import React from "react";
import { X, Users, TrendingUp } from "lucide-react";
import { useNavigate } from "react-router-dom";

const FollowersModal = ({ isOpen, onClose, users, title, type }) => {
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleUserClick = (userId) => {
    onClose();
    navigate(`/profile/${userId}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeInUp">
      <div className="relative w-full max-w-2xl glass-card rounded-3xl shadow-2xl border border-white/10 animate-scaleIn max-h-[80vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-gray-900/90 to-black/90">
          <div className="flex items-center gap-3">
            {type === "followers" ? (
              <div className="p-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl">
                <TrendingUp size={24} className="text-white" />
              </div>
            ) : (
              <div className="p-3 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-xl">
                <Users size={24} className="text-white" />
              </div>
            )}
            <div>
              <h2 className="text-2xl font-cinzel font-bold text-white">
                {title}
              </h2>
              <p className="text-sm text-gray-400 font-montserrat">
                {users?.length || 0} {users?.length === 1 ? "person" : "people"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-full transition-all duration-300 group"
          >
            <X
              size={24}
              className="text-gray-400 group-hover:text-white group-hover:rotate-90 transition-all duration-300"
            />
          </button>
        </div>

        {/* User List */}
        <div className="flex-1 overflow-y-auto p-6">
          {!users || users.length === 0 ? (
            <div className="text-center py-16">
              <div className="inline-block p-6 bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-full mb-4">
                {type === "followers" ? (
                  <TrendingUp size={48} className="text-gray-600" />
                ) : (
                  <Users size={48} className="text-gray-600" />
                )}
              </div>
              <p className="text-gray-400 font-montserrat text-lg">
                {type === "followers"
                  ? "No followers yet"
                  : "Not following anyone yet"}
              </p>
              <p className="text-gray-600 font-montserrat text-sm mt-2">
                {type === "followers"
                  ? "Start connecting with other movie enthusiasts!"
                  : "Discover and follow movie lovers!"}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {users.map((user, idx) => (
                <div
                  key={user.userId || idx}
                  onClick={() => handleUserClick(user.userId)}
                  className="glass-card glass-card-hover rounded-2xl p-4 cursor-pointer transition-all duration-300 hover:scale-[1.02] animate-scaleIn"
                  style={{ animationDelay: `${idx * 0.05}s` }}
                >
                  <div className="flex items-center gap-4">
                    {user.profilePic ? (
                      <div className="relative">
                        <div
                          className={`absolute inset-0 ${
                            type === "followers"
                              ? "bg-gradient-to-r from-purple-500 to-pink-500"
                              : "bg-gradient-to-r from-blue-500 to-cyan-500"
                          } rounded-full blur-md opacity-50`}
                        ></div>
                        <img
                          src={user.profilePic}
                          alt={user.fullName || user.username}
                          className="relative w-16 h-16 rounded-full object-cover border-2 border-white/10"
                        />
                      </div>
                    ) : (
                      <div className="relative">
                        <div
                          className={`absolute inset-0 ${
                            type === "followers"
                              ? "bg-gradient-to-r from-purple-500 to-pink-500"
                              : "bg-gradient-to-r from-blue-500 to-cyan-500"
                          } rounded-full blur-md opacity-50`}
                        ></div>
                        <div
                          className={`relative w-16 h-16 rounded-full ${
                            type === "followers"
                              ? "bg-gradient-to-br from-purple-500 to-pink-500"
                              : "bg-gradient-to-br from-blue-500 to-cyan-500"
                          } flex items-center justify-center text-white font-bold text-2xl border-2 border-white/10`}
                        >
                          {user.fullName?.charAt(0).toUpperCase() ||
                            user.username?.charAt(0).toUpperCase() ||
                            "U"}
                        </div>
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-cinzel font-bold text-white truncate text-lg">
                        {user.fullName || user.username || "User"}
                      </h3>
                      <p className="text-sm text-gray-400 font-montserrat">
                        @{user.username}
                      </p>
                      {user.bio && (
                        <p className="text-xs text-gray-500 font-montserrat mt-1 line-clamp-1">
                          {user.bio}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes scaleIn {
          from {
            opacity: 0;
            transform: scale(0.9);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        .animate-fadeInUp {
          animation: fadeInUp 0.3s ease-out forwards;
        }
        .animate-scaleIn {
          animation: scaleIn 0.3s ease-out forwards;
        }
        .glass-card {
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.02) 100%);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.08);
        }
        .glass-card-hover {
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .glass-card-hover:hover {
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.04) 100%);
          border-color: rgba(239, 68, 68, 0.3);
          transform: translateY(-4px);
          box-shadow: 0 20px 40px rgba(239, 68, 68, 0.15);
        }
      `}</style>
    </div>
  );
};

export default FollowersModal;
