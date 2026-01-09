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
    if (user?.id) {
      dispatch(getFollowing(user.id));
    }
  }, [dispatch, user?.id]);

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
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-900 to-black text-white">
      {/* Header */}
      <div className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 sm:py-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4 sm:mb-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                Social Hub
              </h1>
              <p className="text-gray-400 mt-1 text-sm sm:text-base">
                Connect with friends and discover what they're watching
              </p>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:pb-0 scrollbar-hide">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative flex items-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg font-medium transition-all whitespace-nowrap flex-shrink-0 ${
                    activeTab === tab.id
                      ? "bg-purple-600 text-white"
                      : "bg-gray-800/50 text-gray-400 hover:bg-gray-800 hover:text-white"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-sm sm:text-base">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 py-6 sm:py-8">
        {activeTab === "feed" && (
          <div>
            <ActivityFeed />
          </div>
        )}

        {activeTab === "search" && (
          <div>
            <UserSearch />
          </div>
        )}
      </div>
    </div>
  );
};

export default Social;
