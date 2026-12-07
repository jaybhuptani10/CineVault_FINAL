import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { formatDistanceToNow, isToday, isYesterday } from "date-fns";
import {
  Bookmark,
  Eye,
  Heart,
  MessageSquareQuote,
  RefreshCw,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import { getFeed } from "../../store/socialSlice";
import Avatar from "../UI/Avatar";
import { titlePath } from "../../utils/media";

/* What each backend activity type looks like in the feed */
const TYPES = {
  MOVIE_WATCHED: { verb: "watched", icon: Eye, tone: "text-emerald-400 bg-emerald-500/15", group: "watched" },
  MOVIE_RATED: { verb: "rated", icon: Star, tone: "text-amber-400 bg-amber-500/15", group: "rated" },
  MOVIE_REVIEWED: { verb: "reviewed", icon: MessageSquareQuote, tone: "text-sky-400 bg-sky-500/15", group: "reviews" },
  MOVIE_ADDED_WATCHLIST: { verb: "wants to watch", icon: Bookmark, tone: "text-violet-400 bg-violet-500/15", group: "watchlist" },
  MOVIE_FAVOURITED: { verb: "loved", icon: Heart, tone: "text-rose-400 bg-rose-500/15", group: "watched" },
};

const VERDICTS = {
  perfection: { label: "Perfection", emoji: "🎯", cls: "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30" },
  "go-for-it": { label: "Go for it", emoji: "👍", cls: "bg-sky-500/15 text-sky-300 ring-sky-500/30" },
  "time-pass": { label: "Time pass", emoji: "⏰", cls: "bg-amber-500/15 text-amber-300 ring-amber-500/30" },
  skip: { label: "Skip", emoji: "❌", cls: "bg-red-500/15 text-red-300 ring-red-500/30" },
};

const FILTERS = [
  { id: "all", label: "All" },
  { id: "watched", label: "Watched" },
  { id: "reviews", label: "Reviews" },
  { id: "rated", label: "Ratings" },
  { id: "watchlist", label: "Watchlist" },
];

const posterUrl = (p) =>
  !p ? null : p.startsWith("http") ? p.replace("/w500/", "/w185/") : `https://image.tmdb.org/t/p/w185${p}`;

const dayLabel = (d) =>
  isToday(d)
    ? "Today"
    : isYesterday(d)
      ? "Yesterday"
      : d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "short" });

const Verdict = ({ value }) => {
  if (value === undefined || value === null || value === "") return null;
  const v = VERDICTS[value];
  if (!v) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-semibold text-amber-300 ring-1 ring-amber-500/30">
        <Star className="h-3 w-3 fill-amber-400 text-amber-400" /> {value}
      </span>
    );
  }
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ${v.cls}`}>
      <span aria-hidden>{v.emoji}</span> {v.label}
    </span>
  );
};

const FeedItem = ({ item, index }) => {
  const t = TYPES[item.type] || { verb: "updated", icon: Sparkles, tone: "text-gray-300 bg-white/10" };
  const d = item.details || {};
  const user = item.user || {};
  const name = user.fullName || user.username || "Someone";
  const poster = posterUrl(d.poster);
  const when = item.timestamp ? new Date(item.timestamp) : null;

  return (
    <motion.li
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index, 8) * 0.04 }}
      className="relative flex gap-3 sm:gap-4"
    >
      <Link to={`/profile/${user.userId}`} className="relative shrink-0 self-start">
        <Avatar user={user} size="h-10 w-10 sm:h-11 sm:w-11" />
        <span className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-[#111114] ring-2 ring-[#0a0a0c]">
          <span className={`flex h-full w-full items-center justify-center rounded-full ${t.tone}`}>
            <t.icon className="h-3 w-3" />
          </span>
        </span>
      </Link>

      <div className="min-w-0 flex-1">
        <p className="text-sm leading-snug text-gray-400">
          <Link to={`/profile/${user.userId}`} className="font-semibold text-white hover:text-red-400">
            {name}
          </Link>{" "}
          {t.verb}{" "}
          {d.movieId ? (
            <Link to={titlePath(d.movieId)} className="font-semibold text-gray-100 hover:text-red-400">
              {d.title || "a film"}
            </Link>
          ) : (
            <span className="font-semibold text-gray-100">{d.title || "a film"}</span>
          )}
          {when && (
            <span className="ml-1.5 whitespace-nowrap text-xs text-gray-600">
              · {formatDistanceToNow(when, { addSuffix: true })}
            </span>
          )}
        </p>

        {d.movieId && (
          <Link
            to={titlePath(d.movieId)}
            className="group mt-2.5 flex gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-2.5 transition hover:border-red-500/30 hover:bg-white/[0.06]"
          >
            <div className="aspect-[2/3] w-12 shrink-0 overflow-hidden rounded-lg bg-white/5 sm:w-14">
              {poster && (
                <img src={poster} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
              )}
            </div>
            <div className="flex min-w-0 flex-1 flex-col justify-center py-0.5">
              <p className="truncate text-sm font-semibold text-white">{d.title}</p>
              {d.rating !== undefined && d.rating !== null && d.rating !== "" && (
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <Verdict value={d.rating} />
                </div>
              )}
              {d.reviewSnippet && (
                <p className="mt-1.5 line-clamp-2 text-sm italic text-gray-300">“{d.reviewSnippet}”</p>
              )}
              {!d.reviewSnippet && (d.rating === undefined || d.rating === null || d.rating === "") && (
                <p className="mt-1 text-xs text-gray-500 transition group-hover:text-red-400">Open film →</p>
              )}
            </div>
          </Link>
        )}
      </div>
    </motion.li>
  );
};

const ActivityFeed = ({ onFindPeople }) => {
  const dispatch = useDispatch();
  const { feed, feedLoading, feedError, lastFeedFetch, following } = useSelector((s) => s.social);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    const stale = !lastFeedFetch || Date.now() - lastFeedFetch > 120000;
    if (stale) dispatch(getFeed());
  }, [dispatch, lastFeedFetch]);

  const items = useMemo(() => {
    const list = (Array.isArray(feed) ? feed : []).filter((i) => i.type !== "MOVIE_UNFAVOURITED");
    return filter === "all" ? list : list.filter((i) => TYPES[i.type]?.group === filter);
  }, [feed, filter]);

  const groups = useMemo(() => {
    const out = [];
    for (const item of items) {
      const d = item.timestamp ? new Date(item.timestamp) : new Date();
      const label = dayLabel(d);
      const last = out[out.length - 1];
      if (last && last.label === label) last.items.push(item);
      else out.push({ label, items: [item] });
    }
    return out;
  }, [items]);

  const followsAnyone = Array.isArray(following) && following.length > 0;

  return (
    <section className="rounded-3xl border border-white/10 bg-white/[0.02]">
      <div className="flex flex-col gap-3 border-b border-white/10 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <h2 className="font-cinzel text-lg font-bold">Your feed</h2>
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5 overflow-x-auto scrollbar-hide">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                aria-pressed={filter === f.id}
                className={`cursor-pointer whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  filter === f.id ? "bg-white text-black" : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <button
            onClick={() => dispatch(getFeed())}
            aria-label="Refresh feed"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-gray-400 transition hover:bg-white/5 hover:text-white"
          >
            <RefreshCw className={`h-4 w-4 ${feedLoading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      <div className="p-4 sm:p-6">
        {feedLoading && !items.length ? (
          <ul className="space-y-6">
            {Array.from({ length: 4 }, (_, i) => (
              <li key={i} className="flex gap-4">
                <div className="h-11 w-11 animate-pulse rounded-full bg-white/5" />
                <div className="flex-1 space-y-2.5">
                  <div className="h-3.5 w-2/3 animate-pulse rounded bg-white/5" />
                  <div className="h-20 animate-pulse rounded-2xl bg-white/5" />
                </div>
              </li>
            ))}
          </ul>
        ) : feedError && !items.length ? (
          <div className="py-14 text-center text-gray-400">
            <p>Couldn't load your feed.</p>
            <button onClick={() => dispatch(getFeed())} className="mt-4 cursor-pointer rounded-full border border-white/15 px-5 py-2 text-sm font-semibold text-white hover:bg-white/5">
              Try again
            </button>
          </div>
        ) : !items.length ? (
          <div className="flex flex-col items-center py-14 text-center">
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-red-500/30 bg-red-500/10 shadow-[0_0_40px_-10px_rgba(220,38,38,0.6)]">
              <Users className="h-7 w-7 text-red-400" />
            </div>
            <h3 className="font-cinzel text-xl font-bold">
              {filter !== "all" ? "Nothing here yet" : followsAnyone ? "All quiet for now" : "Your feed is waiting"}
            </h3>
            <p className="mt-2 max-w-sm text-sm text-gray-400">
              {filter !== "all"
                ? "Try another filter, or check back later."
                : followsAnyone
                  ? "When people you follow watch, rate or review films, it'll show up here."
                  : "Follow a few film lovers to see what they're watching, rating and reviewing."}
            </p>
            {!followsAnyone && filter === "all" && onFindPeople && (
              <button
                onClick={onFindPeople}
                className="mt-6 cursor-pointer rounded-full bg-gradient-to-r from-red-600 to-rose-600 px-6 py-2.5 text-sm font-bold text-white shadow-[0_8px_24px_-10px_rgba(225,29,72,0.9)] hover:from-red-500 hover:to-rose-500"
              >
                Find people to follow
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-8">
            {groups.map((g) => (
              <div key={g.label}>
                <div className="mb-4 flex items-center gap-3">
                  <span className="text-xs font-bold uppercase tracking-[0.2em] text-red-400">{g.label}</span>
                  <span className="h-px flex-1 bg-white/10" />
                </div>
                <ul className="space-y-6">
                  {g.items.map((item, i) => (
                    <FeedItem key={item.id || `${item.timestamp}-${i}`} item={item} index={i} />
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default ActivityFeed;
