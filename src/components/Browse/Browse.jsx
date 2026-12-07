import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  CalendarClock,
  ChevronDown,
  Film,
  Flame,
  RadioTower,
  RefreshCw,
  Star,
  Ticket,
} from "lucide-react";
import {
  useDiscoverMoviesQuery,
  useDiscoverTvQuery,
  useGetMovieDetailsQuery,
  useGetTvDetailsQuery,
} from "../../store/MovieDetailSlice";
import { addDays, daysUntil, fmtDate } from "../../utils/dates";

const LANG_NAMES = {
  hi: "Hindi", ta: "Tamil", te: "Telugu", ml: "Malayalam", kn: "Kannada",
  en: "English", ja: "Japanese", ko: "Korean", es: "Spanish", fr: "French",
  bn: "Bengali", mr: "Marathi", pa: "Punjabi", zh: "Chinese",
};

/* ------------------------------------------------------------------ */
/* Per-kind configuration                                              */
/* ------------------------------------------------------------------ */

// News, Reality, Soap, Talk — kept out of TV "on air" & "top rated"
const TV_EXCLUDE = "10763,10764,10767";

const CONFIG = {
  movie: {
    route: "/movie",
    useQuery: useDiscoverMoviesQuery,
    defaultLang: "bollywood",
    tabs: [
      { id: "now", label: "Now showing", icon: Ticket, sub: "Released in the last six weeks and playing in cinemas now." },
      { id: "upcoming", label: "Coming soon", icon: CalendarClock, sub: "Films releasing over the next six months, most anticipated first." },
      { id: "top", label: "Top rated", icon: Star, sub: "The highest-rated films of all time, as voted by movie fans." },
    ],
    langs: [
      { id: "bollywood", label: "Bollywood", heading: "in Bollywood", filter: { with_original_language: "hi" }, minVotes: 300 },
      { id: "south", label: "South", heading: "from the South", filter: { with_original_language: "ta|te|ml|kn" }, minVotes: 150 },
      { id: "hollywood", label: "Hollywood", heading: "in Hollywood", filter: { with_original_language: "en" }, minVotes: 2000 },
      { id: "all", label: "All", heading: null, filter: {}, minVotes: 2000 },
    ],
    params: (tab, l) =>
      tab === "upcoming"
        ? { "primary_release_date.gte": addDays(1), "primary_release_date.lte": addDays(180), sort_by: "popularity.desc", ...l.filter }
        : tab === "top"
          ? { sort_by: "vote_average.desc", "vote_count.gte": l.minVotes, ...l.filter }
          : { "primary_release_date.gte": addDays(-45), "primary_release_date.lte": addDays(0), with_release_type: "2|3", sort_by: "popularity.desc", ...l.filter },
    captions: { upcoming: "Releases", now: "Released" },
    emptyNoun: "films",
  },
  tv: {
    route: "/tv",
    useQuery: useDiscoverTvQuery,
    defaultLang: "hindi",
    tabs: [
      { id: "now", label: "On air", icon: RadioTower, sub: "Series with new episodes out in the last two weeks." },
      { id: "upcoming", label: "Coming soon", icon: CalendarClock, sub: "Brand-new series premiering over the next six months." },
      { id: "top", label: "Top rated", icon: Star, sub: "The highest-rated series of all time, as voted by viewers." },
    ],
    langs: [
      { id: "hindi", label: "Hindi", heading: "in Hindi", filter: { with_original_language: "hi" }, minVotes: 40 },
      { id: "south", label: "South", heading: "from the South", filter: { with_original_language: "ta|te|ml|kn" }, minVotes: 10 },
      { id: "korean", label: "K-Drama", heading: "from Korea", filter: { with_original_language: "ko" }, minVotes: 300 },
      { id: "english", label: "English", heading: "in English", filter: { with_original_language: "en" }, minVotes: 2000 },
      { id: "all", label: "All", heading: null, filter: {}, minVotes: 2000 },
    ],
    params: (tab, l) =>
      tab === "upcoming"
        ? { "first_air_date.gte": addDays(1), "first_air_date.lte": addDays(180), sort_by: "popularity.desc", ...l.filter }
        : tab === "top"
          ? { sort_by: "vote_average.desc", "vote_count.gte": l.minVotes, without_genres: TV_EXCLUDE, ...l.filter }
          : { "air_date.gte": addDays(-14), "air_date.lte": addDays(0), sort_by: "popularity.desc", without_genres: TV_EXCLUDE, ...l.filter },
    captions: { upcoming: "Premieres", now: "Since" },
    emptyNoun: "shows",
  },
};

const MAX_PAGES = 10;

/* ------------------------------------------------------------------ */
/* Cards                                                               */
/* ------------------------------------------------------------------ */

const TitleCard = ({ item, kind, tab, index }) => {
  const cfg = CONFIG[kind];
  const title = item.title || item.name;
  const date = item.release_date || item.first_air_date;
  const days = daysUntil(date);
  const year = date?.slice(0, 4);
  const lang = LANG_NAMES[item.original_language] || item.original_language?.toUpperCase();

  let caption;
  if (tab === "upcoming") caption = date ? `${cfg.captions.upcoming} ${fmtDate(date)}` : "Date TBA";
  else if (tab === "now")
    caption = date ? (kind === "tv" ? `${cfg.captions.now} ${year} · ${lang}` : `${cfg.captions.now} ${fmtDate(date)}`) : "";
  else caption = [year, lang].filter(Boolean).join(" · ");

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index % 20, 10) * 0.03 }}
    >
      <Link
        to={`${cfg.route}/${item.id}`}
        className="group block rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-4 focus-visible:ring-offset-[#050505]"
      >
        <div className="relative aspect-[2/3] overflow-hidden rounded-2xl bg-gradient-to-br from-gray-800 to-gray-900 ring-1 ring-white/10 transition duration-300 group-hover:-translate-y-1 group-hover:ring-red-500/50 group-hover:shadow-[0_20px_40px_-15px_rgba(220,38,38,0.45)]">
          {item.poster_path ? (
            <img
              src={`https://image.tmdb.org/t/p/w342${item.poster_path}`}
              alt={title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <Film className="h-8 w-8 text-gray-600" />
            </div>
          )}

          <div className="absolute left-2.5 top-2.5">
            {tab === "upcoming" && days !== null && days >= 0 ? (
              <span className="rounded-full bg-gradient-to-r from-red-600 to-rose-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-lg">
                {days === 0 ? "Today" : days === 1 ? "Tomorrow" : `In ${days} days`}
              </span>
            ) : item.vote_count > 0 ? (
              <span className="flex items-center gap-1 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-md">
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                {item.vote_average.toFixed(1)}
              </span>
            ) : null}
          </div>

          <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/90 via-black/20 to-transparent p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            <p className="line-clamp-4 text-xs leading-relaxed text-gray-200">{item.overview || "No overview yet."}</p>
          </div>
        </div>

        <div className="mt-3 px-0.5">
          <h3 className="line-clamp-1 text-sm font-bold text-white transition-colors group-hover:text-red-400">{title}</h3>
          <p className="mt-0.5 text-xs text-gray-500">{caption}</p>
        </div>
      </Link>
    </motion.div>
  );
};

const SkeletonCard = () => (
  <div>
    <div className="aspect-[2/3] animate-pulse rounded-2xl bg-white/5 ring-1 ring-white/5" />
    <div className="mt-3 h-3.5 w-3/4 animate-pulse rounded bg-white/5" />
    <div className="mt-2 h-3 w-1/2 animate-pulse rounded bg-white/5" />
  </div>
);

const ResultsPage = ({ kind, params, page, tab, offset }) => {
  const { data, isFetching } = CONFIG[kind].useQuery({ ...params, page });
  if (!data && isFetching) return Array.from({ length: 10 }, (_, i) => <SkeletonCard key={`s${page}-${i}`} />);
  return (data?.results || [])
    .filter((m) => m.poster_path)
    .map((m, i) => <TitleCard key={`${page}-${m.id}`} item={m} kind={kind} tab={tab} index={offset + i} />);
};

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ */
/* "Most anticipated on philmyyshitt" — titles people here marked interested */
/* ------------------------------------------------------------------ */

const AnticipatedCard = ({ kind, tmdbId, count, rank, onReleased }) => {
  const movie = useGetMovieDetailsQuery(tmdbId, { skip: kind !== "movie" });
  const tv = useGetTvDetailsQuery(tmdbId, { skip: kind !== "tv" });
  const d = kind === "movie" ? movie.data : tv.data;
  const date = d ? (kind === "movie" ? d.release_date : d.first_air_date) : null;
  const days = date ? daysUntil(date) : null;
  const released = days !== null && days < 0;

  useEffect(() => {
    if (released) onReleased(tmdbId);
  }, [released, tmdbId, onReleased]);

  if (!d) return <div className="aspect-[2/3] w-32 shrink-0 animate-pulse rounded-xl bg-white/[0.05] sm:w-36" />;
  if (released || !d.poster_path) return null;
  const title = d.title || d.name;
  return (
    <Link to={kind === "tv" ? `/tv/${tmdbId}` : `/movie/${tmdbId}`} className="group w-32 shrink-0 sm:w-36">
      <div className="relative aspect-[2/3] overflow-hidden rounded-xl ring-1 ring-white/10 transition group-hover:-translate-y-1 group-hover:ring-orange-400/50">
        <img src={`https://image.tmdb.org/t/p/w342${d.poster_path}`} alt={title} loading="lazy" className="h-full w-full object-cover" />
        <span className="absolute left-1.5 top-1.5 flex h-6 min-w-6 items-center justify-center rounded-full bg-black/75 px-1.5 text-[11px] font-bold backdrop-blur">#{rank}</span>
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-2 pt-6 text-[11px] font-semibold text-orange-200">
          <Flame className="mr-0.5 inline h-3 w-3" /> {count} interested
        </div>
      </div>
      <p className="mt-2 line-clamp-1 text-[13px] font-semibold text-white/85 group-hover:text-white">{title}</p>
      {date && <p className="text-[11.5px] text-gray-500">{days === 0 ? "Out today" : `In ${days} day${days === 1 ? "" : "s"}`}</p>}
    </Link>
  );
};

const Anticipated = ({ kind }) => {
  const [rows, setRows] = useState([]);
  const [released, setReleased] = useState(() => new Set());
  useEffect(() => {
    let cancelled = false;
    axios
      .get("/api/trending/time", { params: { days: 30, limit: 30 } })
      .then((r) => {
        if (cancelled) return;
        const list = (r.data?.trending || [])
          .map((t) => ({ ...t, id: String(t.tmdbMovieId) }))
          .filter((t) => (kind === "tv" ? /^tv-\d+$/.test(t.id) : /^\d+$/.test(t.id)))
          .map((t) => ({ ...t, tmdbId: t.id.replace(/^tv-/, "") }))
          .slice(0, 12);
        setRows(list);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [kind]);
  const markReleased = React.useCallback((id) => setReleased((s) => (s.has(id) ? s : new Set(s).add(id))), []);
  const visible = rows.filter((r) => !released.has(r.tmdbId));
  if (!visible.length) return null;
  return (
    <section className="mb-12">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2 font-jakarta text-xl font-bold tracking-[-0.01em]">
            <Flame className="h-5 w-5 text-orange-400" /> Most anticipated on philmyyshitt
          </h2>
          <p className="mt-0.5 text-sm text-gray-500">What people here have marked &ldquo;I&rsquo;m interested&rdquo; this month.</p>
        </div>
      </div>
      <div className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-2 scrollbar-hide sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        {visible.map((r, i) => (
          <AnticipatedCard key={r.tmdbId} kind={kind} tmdbId={r.tmdbId} count={r.interestCount} rank={i + 1} onReleased={markReleased} />
        ))}
      </div>
    </section>
  );
};

const Browse = ({ kind = "movie" }) => {
  const cfg = CONFIG[kind];
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = cfg.tabs.some((t) => t.id === searchParams.get("tab")) ? searchParams.get("tab") : "now";
  const lang = cfg.langs.some((l) => l.id === searchParams.get("lang")) ? searchParams.get("lang") : cfg.defaultLang;
  const [pagesByKey, setPagesByKey] = useState({});
  const key = `${kind}:${tab}:${lang}`;
  const pages = pagesByKey[key] || 1;

  const activeLang = cfg.langs.find((l) => l.id === lang);
  const activeTab = cfg.tabs.find((t) => t.id === tab);
  const params = useMemo(() => cfg.params(tab, activeLang), [cfg, tab, activeLang]);
  const first = cfg.useQuery({ ...params, page: 1 });
  const totalPages = Math.min(first.data?.total_pages || 1, MAX_PAGES);
  const hasResults = (first.data?.results || []).some((m) => m.poster_path);

  const setFilter = (next) => setSearchParams({ tab, lang, ...next }, { replace: true });
  const today = new Date().toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#050505] pb-24 pt-24 text-white">
      <div className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[900px] -translate-x-1/2 rounded-full bg-red-700/10 blur-[120px]" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="mb-8">
          <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.25em] text-red-400">
            <span className="h-px w-6 bg-gradient-to-r from-transparent to-red-500" />
            {kind === "tv" ? "TV shows" : "Movies"}
            <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium normal-case tracking-normal text-gray-300">
              {today}
            </span>
          </div>
          <h1 className="mt-4 font-cinzel text-3xl font-bold sm:text-5xl">
            {activeTab.label}{" "}
            {activeLang.heading && (
              <span className="bg-gradient-to-r from-red-500 via-rose-500 to-orange-400 bg-clip-text text-transparent">
                {activeLang.heading}
              </span>
            )}
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-gray-400 sm:text-base">{activeTab.sub}</p>
        </header>

        {/* Controls */}
        <div className="sticky top-16 z-20 -mx-4 mb-8 flex flex-col gap-3 border-b border-white/5 bg-[#050505]/85 px-4 py-3 backdrop-blur-xl sm:-mx-6 sm:px-6 lg:-mx-8 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div role="tablist" aria-label="List" className="flex w-full gap-1 overflow-x-auto rounded-full border border-white/10 bg-white/5 p-1 scrollbar-hide lg:w-auto">
            {cfg.tabs.map((t) => {
              const active = t.id === tab;
              return (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter({ tab: t.id })}
                  className={`relative isolate flex flex-1 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full px-3 py-2 text-sm font-semibold transition-colors sm:px-4 lg:flex-none ${
                    active ? "text-white" : "text-gray-400 hover:text-white"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={`${kind}-tab`}
                      className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-red-600 to-rose-600 shadow-[0_6px_20px_-8px_rgba(225,29,72,0.9)]"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  <t.icon className="hidden h-4 w-4 sm:block" />
                  {t.label}
                </button>
              );
            })}
          </div>

          <div className="flex gap-2 overflow-x-auto scrollbar-hide">
            {cfg.langs.map((l) => {
              const active = l.id === lang;
              return (
                <button
                  key={l.id}
                  onClick={() => setFilter({ lang: l.id })}
                  aria-pressed={active}
                  className={`cursor-pointer whitespace-nowrap rounded-full border px-4 py-1.5 text-sm font-medium transition ${
                    active ? "border-white/80 bg-white text-black" : "border-white/10 text-gray-400 hover:border-white/30 hover:text-white"
                  }`}
                >
                  {l.label}
                </button>
              );
            })}
          </div>
        </div>

        {tab === "upcoming" && <Anticipated kind={kind} />}

        {first.isError ? (
          <div className="flex h-64 flex-col items-center justify-center gap-4 text-center text-gray-400">
            <p>Couldn't load {cfg.emptyNoun} right now.</p>
            <button
              onClick={() => first.refetch()}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/15 px-5 py-2 text-sm font-semibold text-white hover:bg-white/5"
            >
              <RefreshCw className="h-4 w-4" /> Try again
            </button>
          </div>
        ) : !first.isFetching && !hasResults ? (
          <div className="flex h-64 flex-col items-center justify-center text-center text-gray-500">
            <Film className="mb-4 h-12 w-12 opacity-40" />
            <p>No {cfg.emptyNoun} here yet. Try another language.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-5 md:grid-cols-4 lg:grid-cols-5">
              {Array.from({ length: pages }, (_, i) => (
                <ResultsPage key={`${key}-${i + 1}`} kind={kind} params={params} page={i + 1} tab={tab} offset={i * 20} />
              ))}
            </div>

            {pages < totalPages && (
              <div className="mt-12 flex justify-center">
                <button
                  onClick={() => setPagesByKey((p) => ({ ...p, [key]: pages + 1 }))}
                  className="group inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-white/5 px-7 py-3 text-sm font-semibold text-white transition hover:border-red-500/50 hover:bg-red-500/10"
                >
                  Load more
                  <ChevronDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Browse;
