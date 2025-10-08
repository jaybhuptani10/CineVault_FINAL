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
  X,
  ChevronRight,
  Users,
  Camera,
  Award,
} from "lucide-react";
const Meter = ({ ratingOptions }) => {
  const totalVotes = 75199;
  const overallPercentage = 76;

  return (
    <div className="bg-black/60 backdrop-blur-sm rounded-xl p-6 border border-white/20">
      <h3 className="text-lg font-semibold mb-6 text-white">Moctale Meter</h3>

      {/* Circular Progress */}
      <div className="relative w-32 h-32 mx-auto mb-6">
        <svg
          className="w-full h-full transform -rotate-90"
          viewBox="0 0 120 120"
        >
          <circle
            cx="60"
            cy="60"
            r="50"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="8"
            fill="none"
          />
          <circle
            cx="60"
            cy="60"
            r="50"
            stroke="url(#gradient)"
            strokeWidth="8"
            fill="none"
            strokeDasharray={`${overallPercentage * 3.14} ${
              (100 - overallPercentage) * 3.14
            }`}
            className="transition-all duration-1000"
          />
          <defs>
            <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="25%" stopColor="#f59e0b" />
              <stop offset="75%" stopColor="#22c55e" />
              <stop offset="100%" stopColor="#16a34a" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <span className="text-3xl font-bold text-white">
              {overallPercentage}%
            </span>
            <p className="text-xs text-gray-400">
              {totalVotes.toLocaleString()} Votes
            </p>
          </div>
        </div>
      </div>

      {/* Rating Breakdown */}
      <div className="space-y-3">
        {ratingOptions.map((option) => (
          <div key={option.value} className="flex items-center gap-3">
            <div
              className="w-3 h-3 rounded-full"
              style={{
                background:
                  option.value === "perfection"
                    ? "#16a34a"
                    : option.value === "go-for-it"
                    ? "#22c55e"
                    : option.value === "time-pass"
                    ? "#f59e0b"
                    : "#ef4444",
              }}
            ></div>
            <span className="text-sm text-gray-300 flex-1">{option.label}</span>
            <span className="text-sm font-semibold text-white">
              {option.percentage}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Meter;
