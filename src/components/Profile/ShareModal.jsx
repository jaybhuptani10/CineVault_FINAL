import React, { useState } from "react";
import { X, Copy, Check } from "lucide-react";
import { toast } from "react-toastify";

const ShareModal = ({ isOpen, onClose, user }) => {
  const [copied, setCopied] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState("batman");

  const profileUrl = `${window.location.origin}/${
    user?.username || user?.userId || user?._id
  }`;

  const themes = [
    {
      id: "batman",
      name: "Batman",
      gradient: "from-gray-900 to-gray-700",
      color: "#1f2937",
      message:
        "🦇 Gotham needs you! Check out my cinematic journey on CineVault!",
      icon: "🦇",
    },
    {
      id: "stranger",
      name: "Stranger Things",
      gradient: "from-red-900 to-red-700",
      color: "#991b1b",
      message:
        "🔦 Welcome to the Upside Down of cinema! Explore my movie collection on CineVault!",
      icon: "🔦",
    },
    {
      id: "potter",
      name: "Harry Potter",
      gradient: "from-amber-700 to-red-800",
      color: "#b45309",
      message:
        "⚡ Mischief Managed! Discover my magical movie taste on CineVault!",
      icon: "⚡",
    },
    {
      id: "marvel",
      name: "Marvel",
      gradient: "from-red-600 to-yellow-500",
      color: "#dc2626",
      message:
        "🦸 Avengers Assemble! Join me in my cinematic universe on CineVault!",
      icon: "🦸",
    },
    {
      id: "starwars",
      name: "Star Wars",
      gradient: "from-yellow-400 to-orange-500",
      color: "#facc15",
      message:
        "⭐ May the Force be with you! Check out my galaxy of movies on CineVault!",
      icon: "⭐",
    },
  ];

  const currentTheme = themes.find((t) => t.id === selectedTheme) || themes[0];

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(profileUrl);
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = profileUrl;
        textArea.style.position = "fixed";
        textArea.style.left = "-999999px";
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand("copy");
        document.body.removeChild(textArea);
      }
      setCopied(true);
      toast.success("Profile link copied!");
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Copy error:", error);
      toast.error("Failed to copy link");
    }
  };

  const shareViaWhatsApp = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(
      currentTheme.message + " " + profileUrl
    )}`;
    window.open(url, "_blank");
  };

  const shareViaTwitter = () => {
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
      currentTheme.message
    )}&url=${encodeURIComponent(profileUrl)}`;
    window.open(url, "_blank");
  };

  const shareViaEmail = () => {
    const subject = `Check out ${
      user?.fullName || user?.username
    }'s CineVault Profile`;
    const body = `${currentTheme.message}\n\n${profileUrl}`;
    window.location.href = `mailto:?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-[#1a1a1a] rounded-2xl w-full max-w-md border border-gray-800 max-h-[90vh] overflow-y-auto animate-slideUp">
        {/* Header */}
        <div className="p-6 border-b border-gray-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`p-2 bg-gradient-to-r ${currentTheme.gradient} rounded-lg`}
            >
              <span className="text-2xl">{currentTheme.icon}</span>
            </div>
            <h2 className="text-2xl font-bold">Share Profile</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-full transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Profile Preview with Theme Message */}
          <div
            className={`p-4 rounded-xl bg-gradient-to-r ${currentTheme.gradient} bg-opacity-10 border border-gray-700`}
          >
            <div className="flex items-center gap-3 mb-3">
              {user?.profilePic ? (
                <img
                  src={user.profilePic}
                  alt={user.fullName}
                  className="w-12 h-12 rounded-full object-cover"
                />
              ) : (
                <div
                  className={`w-12 h-12 rounded-full bg-gradient-to-br ${currentTheme.gradient} flex items-center justify-center text-white font-bold text-xl`}
                >
                  {user?.fullName?.charAt(0).toUpperCase() || "U"}
                </div>
              )}
              <div>
                <h3 className="font-bold text-white">
                  {user?.fullName || user?.username}
                </h3>
                <p className="text-sm text-gray-400">@{user?.username}</p>
              </div>
            </div>
            <p className="text-sm text-gray-300">{currentTheme.message}</p>
          </div>

          {/* Theme Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-3">
              Choose Your Vibe
            </label>
            <div className="grid grid-cols-5 gap-2">
              {themes.map((theme) => (
                <button
                  key={theme.id}
                  onClick={() => setSelectedTheme(theme.id)}
                  className={`relative aspect-square rounded-xl bg-gradient-to-br ${
                    theme.gradient
                  } transition-all flex items-center justify-center text-2xl ${
                    selectedTheme === theme.id
                      ? "ring-4 ring-white/30 scale-110"
                      : "hover:scale-105 opacity-70 hover:opacity-100"
                  }`}
                  title={theme.name}
                >
                  {theme.icon}
                </button>
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-2 text-center">
              {currentTheme.name}
            </p>
          </div>

          {/* Copy Link */}
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Profile Link
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={profileUrl}
                readOnly
                className="flex-1 px-4 py-3 bg-[#0f0f0f] border border-gray-800 rounded-lg text-gray-300 text-sm focus:outline-none focus:border-red-600"
              />
              <button
                onClick={handleCopy}
                className={`px-4 py-3 rounded-lg font-semibold transition-all flex items-center gap-2 ${
                  copied
                    ? "bg-green-600 text-white"
                    : "bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white"
                }`}
              >
                {copied ? (
                  <>
                    <Check size={18} />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy size={18} />
                    Copy
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Share Options */}
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-3">
              Share Via
            </label>
            <div className="grid grid-cols-3 gap-3">
              <button
                onClick={shareViaWhatsApp}
                className="p-4 bg-[#25D366] hover:bg-[#20BA5A] rounded-xl transition-all flex flex-col items-center gap-2"
              >
                <svg
                  className="w-6 h-6 text-white"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                </svg>
                <span className="text-xs font-medium text-white">WhatsApp</span>
              </button>

              <button
                onClick={shareViaTwitter}
                className="p-4 bg-[#1DA1F2] hover:bg-[#1A8CD8] rounded-xl transition-all flex flex-col items-center gap-2"
              >
                <svg
                  className="w-6 h-6 text-white"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
                </svg>
                <span className="text-xs font-medium text-white">Twitter</span>
              </button>

              <button
                onClick={shareViaEmail}
                className="p-4 bg-gray-700 hover:bg-gray-600 rounded-xl transition-all flex flex-col items-center gap-2"
              >
                <svg
                  className="w-6 h-6 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
                <span className="text-xs font-medium text-white">Email</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
        .animate-slideUp {
          animation: slideUp 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default ShareModal;
