import React from "react";
import { Play, Flame, Calendar } from "lucide-react";

const InterestCard = ({ item }) => (
  <div className="flex gap-2 sm:gap-3 p-2.5 sm:p-3 rounded-lg sm:rounded-xl bg-gradient-to-br from-gray-900/50 to-gray-800/30 hover:from-gray-800/60 hover:to-gray-700/40 transition-all cursor-pointer backdrop-blur-sm border border-gray-800/50 hover:border-purple-500/30 active:scale-98">
    <div className="text-3xl sm:text-4xl lg:text-5xl font-bold bg-gradient-to-br from-purple-400 to-pink-600 bg-clip-text text-transparent self-center w-10 sm:w-12 lg:w-14 text-center flex-shrink-0">
      {item.rank}
    </div>
    <div className="relative group/img flex-shrink-0">
      <img
        src={item.image}
        alt={item.title}
        className="w-14 h-20 sm:w-16 sm:h-24 object-cover rounded-md sm:rounded-lg shadow-lg"
      />
      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/img:opacity-100 transition-opacity rounded-md sm:rounded-lg flex items-center justify-center">
        <Play className="w-5 h-5 sm:w-6 sm:h-6" fill="white" />
      </div>
    </div>
    <div className="flex-1 min-w-0">
      <h4 className="font-semibold mb-1 line-clamp-2 text-xs sm:text-sm leading-tight">
        {item.title}
      </h4>
      <div className="flex flex-wrap items-center gap-1 sm:gap-2 text-[10px] sm:text-xs text-gray-400 mb-1.5 sm:mb-2">
        <Calendar className="w-2.5 h-2.5 sm:w-3 sm:h-3 flex-shrink-0" />
        <span className="truncate">{item.date}</span>
        <span className="hidden sm:inline">•</span>
        <span className="truncate">{item.status}</span>
      </div>
      <div className="flex items-center gap-1 sm:gap-1.5">
        <Flame className="w-3 h-3 sm:w-4 sm:h-4 text-orange-500 flex-shrink-0" />
        <span className="text-xs sm:text-sm font-semibold bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
          {item.interested}
        </span>
      </div>
    </div>
  </div>
);

export default InterestCard;
