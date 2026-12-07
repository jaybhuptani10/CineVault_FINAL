import React, { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, BellRing, Bookmark, BookmarkCheck, Check, Eye, Heart, Loader2, PenLine, X } from "lucide-react";
import { toast } from "react-toastify";
import {
  getUserMovies,
  markAsWatched,
  rateMovie,
  removeMovie,
  submitReview,
  toggleFavourite,
} from "../../services/movieService";
import { addInterest, getInterestStats, removeInterest } from "../../services/interestService";
import { fetchUserLists } from "../../store/listsSlice";
import SaveToListModal from "../UI/SaveToListModal";

const VERDICTS = [
  { value: "perfection", label: "Perfection", emoji: "🎯", hint: "A masterpiece", active: "bg-emerald-400/15 text-emerald-200 ring-emerald-400/40" },
  { value: "go-for-it", label: "Go for it", emoji: "👍", hint: "Highly recommended", active: "bg-sky-400/15 text-sky-200 ring-sky-400/40" },
  { value: "time-pass", label: "Time pass", emoji: "⏰", hint: "Decent entertainment", active: "bg-amber-400/15 text-amber-200 ring-amber-400/40" },
  { value: "skip", label: "Skip", emoji: "❌", hint: "Not worth it", active: "bg-red-400/15 text-red-200 ring-red-400/40" },
];

const Spinner = () => <Loader2 className="h-4 w-4 animate-spin" />;

/**
 * Diary controls for a movie or show: watchlist/lists, watched, verdict,
 * favourite, review — plus "Interested" for films that aren't out yet.
 *
 * media: { storeId, tmdbId, kind, title, posterPath, genres, runtime, year,
 *          language, popularity, voteAverage, actors, director, upcoming }
 */
const MediaTracker = ({ media, editSignal, onReviewSaved }) => {
  const dispatch = useDispatch();
  const location = useLocation();
  const { user, isAuthenticated } = useSelector((s) => s.auth);
  const lists = useSelector((s) => s.lists.lists);
  const userId = user?.userId || user?._id;
  const rootRef = useRef(null);

  const [entry, setEntry] = useState(null);
  const [busy, setBusy] = useState(null);
  const [listOpen, setListOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewText, setReviewText] = useState("");
  const [interest, setInterest] = useState({ count: 0, mine: false, loaded: false });

  // Load this title's diary entry
  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;
    getUserMovies()
      .then((movies) => {
        if (cancelled) return;
        const found = (movies || []).find((m) => String(m.movieId) === media.storeId) || null;
        setEntry(found);
        setReviewText(found?.review || "");
      })
      .catch(() => {});
    if (userId) dispatch(fetchUserLists(userId));
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, media.storeId, userId, dispatch]);

  // Interest stats for upcoming films
  useEffect(() => {
    if (!media.upcoming) return;
    let cancelled = false;
    getInterestStats(media.tmdbId)
      .then((res) => {
        if (cancelled) return;
        const d = res.data || {};
        setInterest({ count: d.interestCount ?? d.InterestCount ?? 0, mine: Boolean(d.isInterested ?? d.IsInterested), loaded: true });
      })
      .catch(() => setInterest((i) => ({ ...i, loaded: true })));
    return () => {
      cancelled = true;
    };
  }, [media.upcoming, media.tmdbId, isAuthenticated]);

  // "Edit review" from the reviews list
  useEffect(() => {
    if (!editSignal) return;
    setReviewOpen(true);
    rootRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [editSignal]);

  const inWatchlist = useMemo(
    () => (lists || []).some((l) => l.name === "Watchlist" && l.movies?.some((m) => String(m.movieId) === media.storeId)),
    [lists, media.storeId],
  );

  const payload = {
    movieId: media.storeId,
    mediaType: media.kind,
    title: media.title,
    poster: media.posterPath ? `https://image.tmdb.org/t/p/w500${media.posterPath}` : null,
    genres: media.genres || [],
    runtime: media.runtime || null,
    releaseYear: media.year || null,
    language: media.language,
    popularity: media.popularity,
    voteAverage: media.voteAverage,
    actors: media.actors || [],
    director: media.director || null,
  };

  const watched = entry?.status === "watched";

  // Marking watched also takes the title off the Watchlist on the server — refresh lists
  const markWatched = async () => {
    const res = await markAsWatched(payload);
    if (userId) dispatch(fetchUserLists(userId));
    return res;
  };
  const verdict = VERDICTS.find((v) => v.value === entry?.rating);

  const run = async (key, fn) => {
    setBusy(key);
    try {
      await fn();
    } catch (err) {
      toast.error(err?.response?.data?.error || "Something went wrong");
    } finally {
      setBusy(null);
    }
  };

  const onWatched = () =>
    run("watched", async () => {
      if (watched) {
        await removeMovie(media.storeId);
        setEntry(null);
        toast.info("Removed from watched");
      } else {
        const res = await markWatched();
        setEntry(res.movie || { ...payload, status: "watched" });
        toast.success("Marked as watched");
      }
    });

  const onVerdict = (value) =>
    run(`v-${value}`, async () => {
      if (!watched) await markWatched();
      const res = await rateMovie(media.storeId, value);
      setEntry((e) => ({ ...(e || payload), ...(res.movie || {}), status: "watched", rating: value }));
      toast.success(`Verdict saved: ${VERDICTS.find((v) => v.value === value)?.label}`);
      onReviewSaved?.();
    });

  const onFavourite = () =>
    run("fav", async () => {
      if (!watched) await markWatched();
      const next = !entry?.isFavourite;
      await toggleFavourite(media.storeId, next);
      setEntry((e) => ({ ...(e || payload), status: "watched", isFavourite: next }));
      toast.success(next ? "Added to favourites" : "Removed from favourites");
    });

  const onReview = () =>
    run("review", async () => {
      const text = reviewText.trim();
      if (!text) return toast.error("Write something first");
      if (!watched) await markWatched();
      const saved = await submitReview(media.storeId, text, entry?.rating || null);
      setEntry((e) => ({ ...(e || payload), ...(saved || {}), status: "watched", review: text }));
      setReviewOpen(false);
      toast.success(entry?.review ? "Review updated" : "Review posted");
      onReviewSaved?.();
    });

  const onInterest = () =>
    run("interest", async () => {
      if (interest.mine) {
        await removeInterest(media.tmdbId);
        setInterest((i) => ({ ...i, mine: false, count: Math.max(0, i.count - 1) }));
      } else {
        await addInterest(media.tmdbId);
        setInterest((i) => ({ ...i, mine: true, count: i.count + 1 }));
        toast.success("We'll keep it on your radar");
      }
    });

  const loginHref = `/auth?redirect=${encodeURIComponent(location.pathname)}`;

  /* ---------- logged out ---------- */
  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-start gap-4 rounded-3xl border border-white/[0.08] bg-gradient-to-br from-white/[0.05] to-white/[0.01] p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="flex-1">
          <p className="font-jakarta font-semibold">Keep it in your diary</p>
          <p className="mt-1 text-sm text-white/50">
            Save it, mark it watched and give your verdict.
            {media.upcoming && interest.count > 0 ? ` ${interest.count} people are waiting for this one.` : ""}
          </p>
        </div>
        <Link
          to={`/auth?mode=signup&redirect=${encodeURIComponent(location.pathname)}`}
          className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-white/90"
        >
          Sign up to track
        </Link>
        <Link to={loginHref} className="text-sm font-semibold text-white/60 hover:text-white">
          Log in
        </Link>
      </div>
    );
  }

  /* ---------- logged in ---------- */
  const pill = (active, activeCls) =>
    `inline-flex h-10 cursor-pointer items-center gap-2 rounded-full px-4 text-[14px] font-semibold ring-1 ring-inset transition disabled:opacity-60 ${
      active ? activeCls : "bg-white/[0.04] text-white/80 ring-white/10 hover:bg-white/[0.08] hover:text-white"
    }`;

  return (
    <div ref={rootRef} className="rounded-3xl border border-white/[0.08] bg-gradient-to-br from-white/[0.05] to-white/[0.01] p-5 sm:p-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-rose-300/90">Your diary</p>
          <p className="mt-1 text-[14px] text-white/55">
            {watched
              ? [
                  "Watched",
                  verdict && `${verdict.emoji} ${verdict.label}`,
                  entry?.isFavourite && "♥ Favourite",
                  entry?.review && "Reviewed",
                ]
                  .filter(Boolean)
                  .join(" · ")
              : inWatchlist
                ? "On your watchlist"
                : media.upcoming
                  ? "Not out yet. Save it or mark your interest."
                  : "Not logged yet"}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {media.upcoming && (
            <button onClick={onInterest} disabled={!!busy} aria-pressed={interest.mine} className={pill(interest.mine, "bg-rose-400/15 text-rose-100 ring-rose-400/40")}>
              {busy === "interest" ? <Spinner /> : interest.mine ? <BellRing className="h-4 w-4" /> : <Bell className="h-4 w-4" />}
              {interest.mine ? "Interested" : "I'm interested"}
              {interest.loaded && interest.count > 0 && <span className="text-white/45">{interest.count}</span>}
            </button>
          )}
          <button onClick={() => setListOpen(true)} className={pill(inWatchlist, "bg-violet-400/15 text-violet-100 ring-violet-400/40")}>
            {inWatchlist ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
            {inWatchlist ? "In watchlist" : "Save to list"}
          </button>
          {!media.upcoming && (
            <button onClick={onWatched} disabled={!!busy} className={pill(watched, "bg-emerald-400/15 text-emerald-100 ring-emerald-400/40")}>
              {busy === "watched" ? <Spinner /> : watched ? <Check className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {watched ? "Watched" : "Mark watched"}
            </button>
          )}
          {!media.upcoming && (
            <button
              onClick={onFavourite}
              disabled={!!busy}
              aria-pressed={!!entry?.isFavourite}
              aria-label={entry?.isFavourite ? "Remove from favourites" : "Add to favourites"}
              className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full ring-1 ring-inset transition disabled:opacity-60 ${
                entry?.isFavourite ? "bg-rose-500/20 text-rose-300 ring-rose-400/40" : "bg-white/[0.04] text-white/70 ring-white/10 hover:bg-white/[0.08] hover:text-white"
              }`}
            >
              {busy === "fav" ? <Spinner /> : <Heart className={`h-4 w-4 ${entry?.isFavourite ? "fill-rose-400" : ""}`} />}
            </button>
          )}
          {!media.upcoming && (
            <button onClick={() => setReviewOpen((o) => !o)} className={pill(reviewOpen, "bg-white text-black ring-white")}>
              <PenLine className="h-4 w-4" /> {entry?.review ? "Edit review" : "Review"}
            </button>
          )}
        </div>
      </div>

      {!media.upcoming && (
        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {VERDICTS.map((v) => {
            const active = entry?.rating === v.value;
            return (
              <button
                key={v.value}
                onClick={() => onVerdict(v.value)}
                disabled={!!busy}
                aria-pressed={active}
                title={v.hint}
                className={`group flex cursor-pointer items-center gap-3 rounded-2xl px-3.5 py-3 text-left ring-1 ring-inset transition disabled:opacity-60 ${
                  active ? v.active : "bg-white/[0.025] text-white/75 ring-white/[0.08] hover:bg-white/[0.06] hover:text-white"
                }`}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] text-lg transition group-hover:scale-105">
                  {busy === `v-${v.value}` ? <Spinner /> : v.emoji}
                </span>
                <span className="min-w-0">
                  <span className="block text-[14px] font-semibold">{v.label}</span>
                  <span className="block truncate text-[12px] opacity-60">{v.hint}</span>
                </span>
              </button>
            );
          })}
        </div>
      )}

      <AnimatePresence initial={false}>
        {reviewOpen && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <div className="pt-5">
              <div className="relative">
                <textarea
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  rows={4}
                  maxLength={2000}
                  autoFocus
                  placeholder={`What did you think of ${media.title}?`}
                  className="w-full resize-y rounded-2xl border border-white/[0.08] bg-black/30 p-4 text-[15px] text-white placeholder-white/25 focus:border-white/25 focus:outline-none focus:ring-4 focus:ring-rose-500/15"
                />
                <span className="pointer-events-none absolute bottom-3 right-4 text-[11px] text-white/30">{reviewText.length}/2000</span>
              </div>
              <div className="mt-3 flex items-center justify-between gap-3">
                <p className="text-[12px] text-white/40">
                  {verdict ? `Posted with your verdict: ${verdict.emoji} ${verdict.label}` : "Tip: pick a verdict above too."}
                </p>
                <div className="flex gap-2">
                  <button onClick={() => setReviewOpen(false)} className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full px-4 text-sm font-semibold text-white/60 hover:text-white">
                    <X className="h-4 w-4" /> Cancel
                  </button>
                  <button
                    onClick={onReview}
                    disabled={!!busy || !reviewText.trim()}
                    className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-gradient-to-b from-rose-500 to-red-600 px-5 text-sm font-semibold text-white shadow-[0_8px_24px_-10px_rgba(244,63,94,0.9)] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {busy === "review" && <Spinner />} {entry?.review ? "Update review" : "Post review"}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <SaveToListModal isOpen={listOpen} onClose={() => setListOpen(false)} movie={{ id: media.storeId, title: media.title, poster_path: media.posterPath }} />
    </div>
  );
};

export default MediaTracker;
