import React, { useEffect, useMemo, useState } from "react";
import { Check, Film, Loader2, Plus, Search, Star, X } from "lucide-react";
import axios from "axios";
import { toast } from "react-toastify";
import { useDispatch } from "react-redux";
import { searchTMDB } from "../../services/TmdbService";
import { fetchFavorites } from "../../store/favouriteMoviesSlice";
import Dialog from "../UI/Dialog";

const MAX_FAVOURITES = 12;
const poster = (p, size = "w342") => (!p ? null : p.startsWith("http") ? p.replace(/\/w\d+\//, `/${size}/`) : `https://image.tmdb.org/t/p/${size}${p}`);

/**
 * Pick favourite films for your profile.
 * `suggestions`: films from your diary shown before you search ({ id, title, year, poster }).
 */
const FavoriteMovieModal = ({ isOpen, onClose, onAddFavorite, existingFavorites = [], suggestions = [] }) => {
  const dispatch = useDispatch();
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [added, setAdded] = useState(() => new Set());

  // Saved favourites use `movieId`; keep a set of ids for quick "already added" checks
  useEffect(() => {
    setAdded(new Set((existingFavorites || []).map((f) => String(f.movieId ?? f.id))));
  }, [existingFavorites]);

  useEffect(() => {
    if (!isOpen) {
      setQuery("");
      setDebounced("");
      setResults([]);
    }
  }, [isOpen]);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query.trim()), 300);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    if (!isOpen || !debounced) {
      setResults([]);
      return;
    }
    let cancelled = false;
    setSearching(true);
    searchTMDB(debounced)
      .then((raw) => {
        if (cancelled) return;
        setResults(
          (raw || [])
            .filter((r) => r.media_type === "movie")
            .map((r) => ({
              id: r.id,
              title: r.title || r.name,
              year: (r.release_date || "").slice(0, 4),
              poster: r.poster_path ? `https://image.tmdb.org/t/p/w500${r.poster_path}` : null,
              rating: r.vote_count > 10 ? r.vote_average : null,
            }))
            // Films with artwork first (keeps search order otherwise)
            .sort((a, b) => Number(!a.poster) - Number(!b.poster)),
        );
      })
      .catch(() => !cancelled && setResults([]))
      .finally(() => !cancelled && setSearching(false));
    return () => {
      cancelled = true;
    };
  }, [debounced, isOpen]);

  const items = debounced ? results : suggestions;
  const remaining = MAX_FAVOURITES - added.size;

  const add = async (movie) => {
    const id = String(movie.id);
    if (added.has(id) || busyId) return;
    if (remaining <= 0) return toast.info(`You can pin up to ${MAX_FAVOURITES} favourites`);
    setBusyId(id);
    try {
      await axios.post("/user/favorites", {
        movieId: id,
        movieTitle: movie.title,
        posterUrl: movie.poster || "",
        movieYear: movie.year || "",
      });
      setAdded((s) => new Set(s).add(id));
      dispatch(fetchFavorites());
      onAddFavorite?.(movie);
      toast.success(`${movie.title} added to favourites`);
    } catch (error) {
      toast.error(error.response?.data?.error || "Couldn't add that film");
    } finally {
      setBusyId(null);
    }
  };

  const heading = useMemo(() => {
    if (debounced) return searching ? "Searching…" : `${results.length} result${results.length === 1 ? "" : "s"}`;
    return suggestions.length ? "From your diary" : null;
  }, [debounced, searching, results.length, suggestions.length]);

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      title="Add favourites"
      subtitle="Pin the films that define your taste."
      width="max-w-2xl"
      footer={
        <div className="flex items-center justify-between gap-4">
          <p className="text-[13px] text-white/45">
            {added.size} pinned{remaining > 0 ? ` · ${remaining} spots left` : " · that's the max"}
          </p>
          <button onClick={onClose} className="h-10 cursor-pointer rounded-full bg-white px-6 text-sm font-semibold text-black transition hover:bg-white/90">
            Done
          </button>
        </div>
      }
    >
      <div className="sticky top-0 z-10 bg-[#101014] px-6 pb-4 pt-5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-white/35" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for a film…"
            aria-label="Search for a film"
            className="h-12 w-full rounded-xl border border-white/[0.08] bg-white/[0.03] pl-11 pr-11 text-[15px] text-white placeholder-white/25 transition focus:border-white/25 focus:bg-white/[0.06] focus:outline-none focus:ring-4 focus:ring-rose-500/15"
          />
          {searching ? (
            <Loader2 className="absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-white/40" />
          ) : query ? (
            <button onClick={() => setQuery("")} aria-label="Clear search" className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-white/40 hover:bg-white/10 hover:text-white">
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </div>
        {heading && <p className="mt-4 text-[12px] font-semibold uppercase tracking-[0.14em] text-white/35">{heading}</p>}
      </div>

      <div className="px-6 pb-6">
        {debounced && !searching && results.length === 0 ? (
          <div className="flex flex-col items-center py-14 text-center">
            <Film className="h-8 w-8 text-white/20" />
            <p className="mt-3 font-semibold">No films found</p>
            <p className="mt-1 text-sm text-white/45">Try another title or spelling.</p>
          </div>
        ) : !debounced && suggestions.length === 0 ? (
          <div className="flex flex-col items-center py-14 text-center">
            <Search className="h-8 w-8 text-white/20" />
            <p className="mt-3 font-semibold">Search for a film you love</p>
            <p className="mt-1 text-sm text-white/45">Classics, guilty pleasures, comfort watches. Anything goes.</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-x-3 gap-y-5 sm:grid-cols-4">
            {items.map((m) => {
              const id = String(m.id);
              const isAdded = added.has(id);
              const busy = busyId === id;
              return (
                <button
                  key={id}
                  onClick={() => add(m)}
                  disabled={isAdded || busy}
                  aria-pressed={isAdded}
                  aria-label={isAdded ? `${m.title} is a favourite` : `Add ${m.title} to favourites`}
                  className="group cursor-pointer text-left disabled:cursor-default"
                >
                  <div className={`relative aspect-[2/3] overflow-hidden rounded-xl bg-white/[0.04] ring-1 transition ${isAdded ? "ring-2 ring-rose-400" : "ring-white/[0.08] group-hover:ring-white/30"}`}>
                    {m.poster ? (
                      <img src={poster(m.poster)} alt="" loading="lazy" className={`h-full w-full object-cover transition duration-300 ${isAdded ? "opacity-60" : "group-hover:scale-105"}`} />
                    ) : (
                      <div className="flex h-full items-center justify-center p-2 text-center text-[12px] text-white/30">{m.title}</div>
                    )}
                    <span
                      className={`absolute right-1.5 top-1.5 flex h-8 w-8 items-center justify-center rounded-full shadow-lg transition ${
                        isAdded ? "bg-rose-500 text-white" : "bg-black/70 text-white opacity-0 backdrop-blur group-hover:opacity-100"
                      }`}
                    >
                      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : isAdded ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                    </span>
                    {m.rating ? (
                      <span className="absolute bottom-1.5 left-1.5 flex items-center gap-1 rounded-md bg-black/70 px-1.5 py-0.5 text-[11px] font-semibold backdrop-blur">
                        <Star className="h-3 w-3 fill-amber-300 text-amber-300" /> {Number(m.rating).toFixed(1)}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-2 line-clamp-1 text-[13px] font-semibold text-white/85">{m.title}</p>
                  {m.year && <p className="text-[12px] text-white/40">{m.year}</p>}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </Dialog>
  );
};

export default FavoriteMovieModal;
