import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Users, Search as SearchIcon } from "lucide-react";
import UserSearch from "../components/Social/UserSearch";
import ActivityFeed from "../components/Social/ActivityFeed";
import { getFollowing } from "../store/socialSlice";

const Social = () => {
  const dispatch = useDispatch();
  const [activeTab, setActiveTab] = useState("feed");
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    const userId = user?.userId || user?.id;
    if (userId) {
      dispatch(getFollowing(userId));
    }
  }, [dispatch, user]);

  const tabs = [
    {
      id: "feed",
      label: "Activity Feed",
      icon: Users,
    },
    {
      id: "search",
      label: "Find Friends",
      icon: SearchIcon,
    },
  ];

  return (
    <>
      <style>{`
        @keyframes blob {
          0%, 100% {
            transform: translate(0, 0) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>

      <div
        className="min-h-screen py-26 text-white relative overflow-hidden"
        style={{
          background:
            "linear-gradient(135deg, #0a0a0a 0%, #1a0505 50%, #0a0a0a 100%)",
        }}
      >
        {/* Background Ambience - Red Theme */}
        <div className="fixed inset-0 z-0 pointer-events-none">
          <div className="absolute top-0 -left-1/4 w-1/2 h-1/2 bg-red-900/10 rounded-full blur-[120px] animate-blob"></div>
          <div className="absolute bottom-0 -right-1/4 w-1/2 h-1/2 bg-rose-900/10 rounded-full blur-[120px] animate-blob animation-delay-2000"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1/2 h-1/2 bg-red-950/5 rounded-full blur-[120px] animate-blob animation-delay-4000"></div>
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header Section */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-2">
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-red-100 to-red-300">
                  Social Hub
                </span>
              </h1>
              <p className="text-gray-400 text-base">
                Discover what your friends are watching and rating
              </p>
            </div>

            {/* Navigation Tabs */}
            <div className="flex p-1 bg-gray-900/40 backdrop-blur-md border border-white/5 rounded-xl">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-sm transition-all duration-300 ${
                      isActive
                        ? "text-white bg-gradient-to-r from-red-600 to-rose-600 shadow-lg shadow-red-900/20"
                        : "text-gray-400 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 transition-transform duration-300 ${
                        isActive ? "scale-110" : ""
                      }`}
                    />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Main Content Area */}
          <div className="min-h-[500px] relative">
            <div
              className={`transition-all duration-500 ease-out ${
                activeTab === "feed"
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-4 absolute inset-0 pointer-events-none"
              }`}
            >
              <ActivityFeed />
            </div>

            <div
              className={`transition-all duration-500 ease-out ${
                activeTab === "search"
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-4 absolute inset-0 pointer-events-none"
              }`}
            >
              <UserSearch />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Social;
