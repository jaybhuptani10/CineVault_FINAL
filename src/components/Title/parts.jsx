import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronRight, Film, Play, Star, Tv, X } from "lucide-react";

const img = (path, size = "w500") => (path ? `https://image.tmdb.org/t/p/${size}${path}` : null);

/* ------------------------------------------------------------------ */
/* Layout                                                              */
/* ------------------------------------------------------------------ */

export const Section = ({ id, title, subtitle, action, children, className = "" }) => (
  <section id={id} className={`scroll-mt-24 ${className}`}>
    <div className="mb-5 flex items-end justify-between gap-4">
      <div>
        <h2 className="font-jakarta text-xl font-bold tracking-[-0.02em] sm:text-2xl">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-white/45">{subtitle}</p>}
      </div>
      {action}
    </div>
    {children}
  </section>
);

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

export const TitleHero = ({
  kind,
  title,
  tagline,
  backdropPath,
  posterPath,
  meta = [],
  certification,
  voteAverage,
  voteCount,
  genres = [],
  overview,
  creditLabel,
  credits = [],
  trailerKey,
  onPlayTrailer,
  badges,
  children,
}) => {
  const [expanded, setExpanded] = useState(false);
  const longOverview = (overview || "").length > 320;
  const backdrop = img(backdropPath, "w1280");

  return (
    <header className="relative isolate overflow-hidden">
      {/* Backdrop */}
      <div aria-hidden className="absolute inset-0 -z-10">
        {backdrop && (
          <motion.img
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            src={backdrop}
            alt=""
            className="h-full w-full object-cover object-[center_20%]"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#060608] via-[#060608]/70 to-[#060608]/10" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#060608] via-[#060608]/25 to-[#060608]/40" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#060608] to-transparent" />
      </div>

      <div className="mx-auto grid max-w-7xl gap-8 px-5 pb-12 pt-28 sm:px-8 md:grid-cols-[220px_1fr] md:items-end md:gap-10 md:pb-14 md:pt-36 lg:grid-cols-[260px_1fr]">
        {/* Poster */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto w-44 overflow-hidden rounded-2xl bg-white/5 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.95)] ring-1 ring-white/15 sm:w-52 md:mx-0 md:w-full"
        >
          {posterPath ? (
            <img src={img(posterPath, "w500")} alt={title} className="aspect-[2/3] w-full object-cover" />
          ) : (
            <div className="flex aspect-[2/3] items-center justify-center text-white/20">
              {kind === "tv" ? <Tv className="h-10 w-10" /> : <Film className="h-10 w-10" />}
            </div>
          )}
        </motion.div>

        {/* Info */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="min-w-0"
        >
          <div className="flex flex-wrap items-center gap-2 text-[13px] text-white/70">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 font-medium text-white ring-1 ring-inset ring-white/10 backdrop-blur">
              {kind === "tv" ? <Tv className="h-3.5 w-3.5" /> : <Film className="h-3.5 w-3.5" />}
              {kind === "tv" ? "Series" : "Movie"}
            </span>
            {certification && (
              <span className="rounded-md border border-white/30 px-1.5 py-0.5 text-[11px] font-semibold text-white/90">{certification}</span>
            )}
            {meta.filter(Boolean).map((m, i) => (
              <React.Fragment key={i}>
                <span className="text-white/25">•</span>
                <span>{m}</span>
              </React.Fragment>
            ))}
            {badges}
          </div>

          <h1 className="mt-4 font-jakarta text-[34px] font-extrabold leading-[1.05] tracking-[-0.035em] sm:text-5xl lg:text-[64px]">
            {title}
          </h1>
          {tagline && <p className="mt-3 text-[15px] italic text-white/55 sm:text-base">{tagline}</p>}

          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
            {voteCount > 0 && (
              <div className="flex items-center gap-2">
                <span className="flex items-center gap-1.5 rounded-lg bg-amber-400/15 px-2.5 py-1 text-[15px] font-bold text-amber-300 ring-1 ring-inset ring-amber-400/20">
                  <Star className="h-4 w-4 fill-amber-300 text-amber-300" />
                  {voteAverage.toFixed(1)}
                </span>
                <span className="text-[13px] text-white/45">{Intl.NumberFormat("en", { notation: "compact" }).format(voteCount)} ratings on TMDB</span>
              </div>
            )}
            {genres.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {genres.map((g) => (
                  <span key={g.id} className="rounded-full bg-white/[0.07] px-3 py-1 text-[12px] font-medium text-white/75 ring-1 ring-inset ring-white/10">
                    {g.name}
                  </span>
                ))}
              </div>
            )}
          </div>

          {overview && (
            <div className="mt-5 max-w-2xl">
              <p className={`text-[15px] leading-relaxed text-white/75 sm:text-base ${longOverview && !expanded ? "line-clamp-3" : ""}`}>
                {overview}
              </p>
              {longOverview && (
                <button onClick={() => setExpanded((e) => !e)} className="mt-1 cursor-pointer text-[13px] font-semibold text-white/60 hover:text-white">
                  {expanded ? "Show less" : "Read more"}
                </button>
              )}
            </div>
          )}

          {credits.length > 0 && (
            <p className="mt-4 text-[14px] text-white/50">
              {creditLabel}{" "}
              {credits.map((c, i) => (
                <React.Fragment key={c.id}>
                  {i > 0 && ", "}
                  <Link to={`/person/${c.id}`} className="font-semibold text-white/90 hover:text-rose-300">
                    {c.name}
                  </Link>
                </React.Fragment>
              ))}
            </p>
          )}

          <div className="mt-7 flex flex-wrap items-center gap-3">
            {trailerKey && (
              <button
                onClick={onPlayTrailer}
                className="group inline-flex h-12 cursor-pointer items-center gap-2.5 rounded-full bg-white pl-2 pr-6 text-[15px] font-semibold text-black shadow-[0_10px_40px_-10px_rgba(255,255,255,0.45)] transition hover:bg-white/90 active:scale-[0.98]"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-black text-white transition group-hover:scale-105">
                  <Play className="ml-0.5 h-3.5 w-3.5 fill-white" />
                </span>
                Play trailer
              </button>
            )}
            {children}
          </div>
        </motion.div>
      </div>
    </header>
  );
};

/* ------------------------------------------------------------------ */
/* Trailer                                                             */
/* ------------------------------------------------------------------ */

export const TrailerModal = ({ videoKey, onClose }) => {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
    >
      <motion.div
        initial={{ scale: 0.96, y: 10 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.96, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="relative aspect-video w-full max-w-5xl overflow-hidden rounded-2xl bg-black shadow-2xl ring-1 ring-white/10"
      >
        <iframe
          title="Trailer"
          src={`https://www.youtube.com/embed/${videoKey}?autoplay=1&rel=0`}
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          className="h-full w-full"
        />
        <button
          onClick={onClose}
          aria-label="Close trailer"
          className="absolute right-3 top-3 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-black/70 text-white backdrop-blur hover:bg-black"
        >
          <X className="h-5 w-5" />
        </button>
      </motion.div>
    </motion.div>
  );
};

export const TrailerHost = ({ videoKey, open, onClose }) => (
  <AnimatePresence>{open && videoKey && <TrailerModal videoKey={videoKey} onClose={onClose} />}</AnimatePresence>
);

/* ------------------------------------------------------------------ */
/* Where to watch                                                      */
/* ------------------------------------------------------------------ */

export const WatchProviders = ({ providers }) => {
  const groups = [
    { key: "flatrate", label: "Stream" },
    { key: "ads", label: "Free with ads" },
    { key: "free", label: "Free" },
    { key: "rent", label: "Rent" },
    { key: "buy", label: "Buy" },
  ].filter((g) => providers?.[g.key]?.length);

  if (!groups.length) {
    return (
      <p className="rounded-2xl border border-white/[0.08] bg-white/[0.02] px-5 py-4 text-sm text-white/50">
        Not available to stream, rent or buy in India right now.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {groups.map((g) => (
        <div key={g.key} className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <span className="w-28 shrink-0 text-[12px] font-semibold uppercase tracking-[0.14em] text-white/40">{g.label}</span>
          <div className="flex flex-wrap gap-2">
            {providers[g.key].map((p) => (
              <a
                key={p.provider_id}
                href={providers.link}
                target="_blank"
                rel="noreferrer"
                title={p.provider_name}
                className="group flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-white/[0.03] py-1.5 pl-1.5 pr-3.5 transition hover:border-white/20 hover:bg-white/[0.06]"
              >
                <img src={img(p.logo_path, "w92")} alt="" className="h-8 w-8 rounded-lg" />
                <span className="text-[13px] font-medium text-white/85">{p.provider_name}</span>
              </a>
            ))}
          </div>
        </div>
      ))}
      <p className="pt-1 text-[11px] text-white/30">Availability in India, powered by JustWatch.</p>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Cast                                                                */
/* ------------------------------------------------------------------ */

export const CastRail = ({ cast = [] }) => (
  <div className="-mx-5 flex gap-3 overflow-x-auto px-5 pb-2 scrollbar-hide sm:mx-0 sm:px-0">
    {cast.map((c) => (
      <Link key={c.credit_id || c.id} to={`/person/${c.id}`} className="group w-[120px] shrink-0 sm:w-[132px]">
        <div className="aspect-[4/5] overflow-hidden rounded-2xl bg-white/[0.04] ring-1 ring-white/[0.08] transition group-hover:ring-rose-400/40">
          {c.profile_path ? (
            <img src={img(c.profile_path, "w185")} alt={c.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
          ) : (
            <div className="flex h-full items-center justify-center font-jakarta text-3xl font-bold text-white/15">{c.name?.[0]}</div>
          )}
        </div>
        <p className="mt-2 line-clamp-1 text-[13px] font-semibold text-white/90 group-hover:text-white">{c.name}</p>
        <p className="line-clamp-1 text-[12px] text-white/40">{c.character || c.roles?.[0]?.character}</p>
      </Link>
    ))}
  </div>
);

/* ------------------------------------------------------------------ */
/* Poster grid (more like this)                                        */
/* ------------------------------------------------------------------ */

export const PosterGrid = ({ items = [], kind }) => (
  <div className="grid grid-cols-3 gap-x-3 gap-y-6 sm:grid-cols-4 lg:grid-cols-5">
    {items.map((r) => {
      const title = r.title || r.name;
      const year = (r.release_date || r.first_air_date || "").slice(0, 4);
      return (
        <Link key={r.id} to={`/${kind === "tv" ? "tv" : "movie"}/${r.id}`} className="group">
          <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-white/[0.04] ring-1 ring-white/[0.08] transition duration-300 group-hover:-translate-y-1 group-hover:ring-rose-400/40">
            <img src={img(r.poster_path, "w342")} alt={title} loading="lazy" className="h-full w-full object-cover" />
            {r.vote_count > 20 && (
              <span className="absolute left-2 top-2 flex items-center gap-1 rounded-md bg-black/70 px-1.5 py-0.5 text-[11px] font-semibold backdrop-blur">
                <Star className="h-3 w-3 fill-amber-300 text-amber-300" /> {r.vote_average.toFixed(1)}
              </span>
            )}
          </div>
          <p className="mt-2 line-clamp-1 text-[13px] font-semibold text-white/85 group-hover:text-white">{title}</p>
          {year && <p className="text-[12px] text-white/40">{year}</p>}
        </Link>
      );
    })}
  </div>
);

/* ------------------------------------------------------------------ */
/* Facts card                                                          */
/* ------------------------------------------------------------------ */

export const FactsCard = ({ facts = [], chips, footer }) => (
  <aside className="rounded-3xl border border-white/[0.08] bg-white/[0.025] p-6">
    <h2 className="font-jakarta text-base font-bold tracking-[-0.01em]">Details</h2>
    <dl className="mt-4 space-y-4">
      {facts
        .filter((f) => f && f.value)
        .map((f) => (
          <div key={f.label}>
            <dt className="text-[12px] font-medium uppercase tracking-[0.12em] text-white/35">{f.label}</dt>
            <dd className="mt-1 text-[14px] text-white/85">{f.value}</dd>
          </div>
        ))}
    </dl>
    {chips}
    {footer}
  </aside>
);

export const CollectionLink = ({ collection }) =>
  collection ? (
    <Link
      to={`/collection/${collection.id}`}
      className="group mt-6 flex items-center gap-3 overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.03] p-2 pr-3 transition hover:border-white/20"
    >
      <div className="h-16 w-12 shrink-0 overflow-hidden rounded-lg bg-white/5">
        {collection.poster_path && <img src={img(collection.poster_path, "w92")} alt="" className="h-full w-full object-cover" />}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-white/35">Part of</p>
        <p className="line-clamp-2 text-[13px] font-semibold text-white/90">{collection.name}</p>
      </div>
      <ChevronRight className="h-4 w-4 shrink-0 text-white/30 transition group-hover:translate-x-0.5 group-hover:text-white" />
    </Link>
  ) : null;

/* ------------------------------------------------------------------ */
/* Loading / error                                                     */
/* ------------------------------------------------------------------ */

export const DetailSkeleton = () => (
  <div className="min-h-screen bg-[#060608]">
    <div className="mx-auto grid max-w-7xl gap-10 px-5 pb-12 pt-36 sm:px-8 md:grid-cols-[220px_1fr] md:items-end lg:grid-cols-[260px_1fr]">
      <div className="mx-auto aspect-[2/3] w-44 animate-pulse rounded-2xl bg-white/[0.06] md:w-full" />
      <div className="space-y-4">
        <div className="h-5 w-48 animate-pulse rounded-full bg-white/[0.06]" />
        <div className="h-14 w-3/4 animate-pulse rounded-xl bg-white/[0.06]" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-white/[0.06]" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-white/[0.06]" />
        <div className="flex gap-3 pt-3">
          <div className="h-12 w-40 animate-pulse rounded-full bg-white/[0.06]" />
          <div className="h-12 w-40 animate-pulse rounded-full bg-white/[0.06]" />
        </div>
      </div>
    </div>
  </div>
);

export const DetailError = ({ what, onRetry }) => (
  <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#060608] text-white/60">
    <p>Couldn't load this {what}.</p>
    <button onClick={onRetry} className="cursor-pointer rounded-full border border-white/15 px-5 py-2 text-sm font-semibold text-white hover:bg-white/5">
      Try again
    </button>
  </div>
);
