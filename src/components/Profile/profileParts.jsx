/* eslint-disable react-refresh/only-export-components */
import React from "react";
import { Link } from "react-router-dom";
import { Bookmark, Eye, Heart, MessageSquareQuote, Star } from "lucide-react";

// Pieces shared by your own profile and other people's profiles.

export const VERDICTS = [
  { value: "perfection", label: "Perfection", emoji: "🎯", bar: "bg-emerald-400", chip: "bg-emerald-400/15 text-emerald-200 ring-emerald-400/30" },
  { value: "go-for-it", label: "Go for it", emoji: "👍", bar: "bg-sky-400", chip: "bg-sky-400/15 text-sky-200 ring-sky-400/30" },
  { value: "time-pass", label: "Time pass", emoji: "⏰", bar: "bg-amber-400", chip: "bg-amber-400/15 text-amber-200 ring-amber-400/30" },
  { value: "skip", label: "Skip", emoji: "❌", bar: "bg-red-400", chip: "bg-red-400/15 text-red-200 ring-red-400/30" },
];
export const verdictOf = (v) => VERDICTS.find((x) => x.value === v);

export const ACTIVITY = {
  MOVIE_WATCHED: { verb: "Watched", icon: Eye, tone: "text-emerald-300 bg-emerald-400/10" },
  MOVIE_RATED: { verb: "Gave a verdict on", icon: Star, tone: "text-amber-300 bg-amber-400/10" },
  MOVIE_REVIEWED: { verb: "Reviewed", icon: MessageSquareQuote, tone: "text-sky-300 bg-sky-400/10" },
  MOVIE_ADDED_WATCHLIST: { verb: "Added to watchlist", icon: Bookmark, tone: "text-violet-300 bg-violet-400/10" },
  MOVIE_FAVOURITED: { verb: "Loved", icon: Heart, tone: "text-rose-300 bg-rose-400/10" },
};

/** Posters are stored as full TMDB URLs (w500) — use a lighter size in grids. */
export const posterSrc = (p, size = "w342") =>
  !p ? null : p.startsWith("http") ? p.replace(/\/w\d+\//, `/${size}/`).replace("/original/", `/${size}/`) : `https://image.tmdb.org/t/p/${size}${p}`;

export const EmptyState = ({ icon: Icon, title, text, action }) => (
  <div className="flex flex-col items-center rounded-3xl border border-dashed border-white/10 px-6 py-16 text-center">
    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.05]">
      <Icon className="h-6 w-6 text-white/50" />
    </div>
    <p className="mt-5 font-jakarta text-lg font-semibold">{title}</p>
    <p className="mt-1.5 max-w-sm text-sm text-white/45">{text}</p>
    {action && <div className="mt-6 flex flex-wrap justify-center gap-2">{action}</div>}
  </div>
);

export const PrimaryLink = ({ to, children }) => (
  <Link to={to} className="inline-flex h-10 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-black transition hover:bg-white/90">
    {children}
  </Link>
);
export const GhostLink = ({ to, children }) => (
  <Link to={to} className="inline-flex h-10 items-center gap-2 rounded-full bg-white/[0.06] px-5 text-sm font-semibold text-white/85 ring-1 ring-inset ring-white/10 transition hover:bg-white/[0.1]">
    {children}
  </Link>
);

export const PosterCard = ({ to, poster, title, children, badge }) => (
  <Link to={to} className="group block">
    <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-white/[0.04] ring-1 ring-white/[0.08] transition duration-300 group-hover:-translate-y-1 group-hover:ring-rose-400/40 group-hover:shadow-[0_20px_40px_-20px_rgba(244,63,94,0.5)]">
      {poster ? (
        <img src={poster} alt={title} loading="lazy" className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full items-center justify-center p-3 text-center text-xs text-white/30">{title}</div>
      )}
      {badge}
    </div>
    <p className="mt-2 line-clamp-1 text-[13px] font-semibold text-white/85 group-hover:text-white">{title}</p>
    {children}
  </Link>
);
