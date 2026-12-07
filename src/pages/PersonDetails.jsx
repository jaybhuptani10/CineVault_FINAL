import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Cake, Clapperboard, ExternalLink, Film, MapPin, Star, Tv } from "lucide-react";
import { useGetPersonDetailsQuery } from "../store/MovieDetailSlice";
import { tmdbItemPath } from "../utils/media";

const img = (path, size = "w342") => (path ? `https://image.tmdb.org/t/p/${size}${path}` : null);

const age = (birthday, deathday) => {
  if (!birthday) return null;
  const end = deathday ? new Date(deathday) : new Date();
  const b = new Date(birthday);
  let a = end.getFullYear() - b.getFullYear();
  if (end.getMonth() < b.getMonth() || (end.getMonth() === b.getMonth() && end.getDate() < b.getDate())) a--;
  return a;
};
const longDate = (s) =>
  s ? new Date(`${s}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : null;

const year = (c) => (c.release_date || c.first_air_date || "").slice(0, 4);

/** Merge duplicate credits (same title, several roles) and sort newest first. */
function buildCredits(list, roleKey) {
  const byKey = new Map();
  for (const c of list) {
    const key = `${c.media_type}-${c.id}`;
    const role = c[roleKey];
    const existing = byKey.get(key);
    if (existing) {
      if (role && !existing.roles.includes(role)) existing.roles.push(role);
    } else {
      byKey.set(key, { ...c, roles: role ? [role] : [] });
    }
  }
  return [...byKey.values()].sort((a, b) => {
    const ya = year(a) || "9999"; // undated = upcoming → top
    const yb = year(b) || "9999";
    return yb.localeCompare(ya);
  });
}

const PersonSkeleton = () => (
  <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 pt-28 sm:px-6 md:flex-row lg:px-8">
    <div className="aspect-[2/3] w-56 animate-pulse rounded-3xl bg-white/5" />
    <div className="flex-1 space-y-4">
      <div className="h-10 w-1/2 animate-pulse rounded bg-white/5" />
      <div className="h-4 w-1/3 animate-pulse rounded bg-white/5" />
      <div className="h-40 animate-pulse rounded-2xl bg-white/5" />
    </div>
  </div>
);

const PersonDetails = () => {
  const { id } = useParams();
  const { data: p, isLoading, isError, refetch } = useGetPersonDetailsQuery(id);
  const [bioOpen, setBioOpen] = useState(false);
  const [dept, setDept] = useState(null);
  const [media, setMedia] = useState("all");

  useEffect(() => {
    if (p?.name) document.title = `${p.name} · philmyyshitt`;
    return () => {
      document.title = "philmyyshitt · Your film diary";
    };
  }, [p?.name]);

  const { departments, knownFor } = useMemo(() => {
    const cast = buildCredits(p?.combined_credits?.cast || [], "character");
    const crewRaw = p?.combined_credits?.crew || [];
    const groups = { Acting: cast };
    for (const c of crewRaw) (groups[c.department] ||= []).push(c);
    for (const d of Object.keys(groups)) if (d !== "Acting") groups[d] = buildCredits(groups[d], "job");

    const all = [...(p?.combined_credits?.cast || []), ...crewRaw];
    const seen = new Set();
    const top = all
      .filter((c) => c.poster_path && !(c.genre_ids || []).some((g) => [10763, 10767].includes(g)))
      .sort((a, b) => (b.vote_count || 0) - (a.vote_count || 0))
      .filter((c) => {
        const k = `${c.media_type}-${c.id}`;
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      })
      .slice(0, 10);

    const order = Object.keys(groups)
      .filter((d) => groups[d].length)
      .sort((a, b) => (a === p?.known_for_department ? -1 : b === p?.known_for_department ? 1 : groups[b].length - groups[a].length));
    return { departments: order.map((d) => ({ name: d, credits: groups[d] })), knownFor: top };
  }, [p]);

  if (isLoading) return <div className="min-h-screen bg-[#050505]"><PersonSkeleton /></div>;
  if (isError || !p) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#050505] text-gray-400">
        <p>Couldn't load this person.</p>
        <button onClick={refetch} className="cursor-pointer rounded-full border border-white/15 px-5 py-2 text-sm font-semibold text-white hover:bg-white/5">
          Try again
        </button>
      </div>
    );
  }

  const activeDept = dept && departments.some((d) => d.name === dept) ? dept : departments[0]?.name;
  const credits = (departments.find((d) => d.name === activeDept)?.credits || []).filter(
    (c) => media === "all" || c.media_type === media,
  );
  const bio = p.biography?.trim();
  const longBio = bio && bio.length > 600;
  const ex = p.external_ids || {};
  const links = [
    ex.instagram_id && { label: "Instagram", href: `https://instagram.com/${ex.instagram_id}` },
    ex.twitter_id && { label: "X", href: `https://x.com/${ex.twitter_id}` },
    ex.imdb_id && { label: "IMDb", href: `https://www.imdb.com/name/${ex.imdb_id}` },
  ].filter(Boolean);
  const totalCredits = new Set(
    [...(p.combined_credits?.cast || []), ...(p.combined_credits?.crew || [])].map((c) => `${c.media_type}-${c.id}`),
  ).size;

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#050505] pb-24 pt-24 text-white">
      <div className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[900px] -translate-x-1/2 rounded-full bg-red-700/10 blur-[120px]" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <button onClick={() => window.history.back()} className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-gray-400 transition hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Back
        </button>

        {/* Header */}
        <div className="mt-8 flex flex-col gap-8 md:flex-row lg:gap-12">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-44 shrink-0 self-start overflow-hidden rounded-3xl bg-white/5 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.9)] ring-1 ring-white/15 sm:w-56 lg:w-64"
          >
            {p.profile_path ? (
              <img src={img(p.profile_path, "h632")} alt={p.name} className="aspect-[2/3] w-full object-cover" />
            ) : (
              <div className="flex aspect-[2/3] items-center justify-center text-6xl font-bold text-gray-700">{p.name?.[0]}</div>
            )}
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} className="min-w-0 flex-1">
            {p.known_for_department && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-gray-200 ring-1 ring-white/10">
                <Clapperboard className="h-3.5 w-3.5" /> {p.known_for_department}
              </span>
            )}
            <h1 className="mt-4 font-cinzel text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">{p.name}</h1>

            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-gray-300">
              {p.birthday && (
                <span className="flex items-center gap-1.5">
                  <Cake className="h-4 w-4 text-gray-500" />
                  {longDate(p.birthday)}
                  {p.deathday ? ` – ${longDate(p.deathday)}` : ""}
                  <span className="text-gray-500">({age(p.birthday, p.deathday)}{p.deathday ? "" : " years"})</span>
                </span>
              )}
              {p.place_of_birth && (
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-gray-500" /> {p.place_of_birth}
                </span>
              )}
              {totalCredits > 0 && (
                <span className="flex items-center gap-1.5">
                  <Film className="h-4 w-4 text-gray-500" /> {totalCredits} credits
                </span>
              )}
            </div>

            {bio ? (
              <div className="mt-6 max-w-3xl">
                <p className={`whitespace-pre-line leading-relaxed text-gray-300 ${longBio && !bioOpen ? "line-clamp-6" : ""}`}>{bio}</p>
                {longBio && (
                  <button onClick={() => setBioOpen((o) => !o)} className="mt-2 cursor-pointer text-sm font-semibold text-red-400 hover:text-red-300">
                    {bioOpen ? "Show less" : "Read more"}
                  </button>
                )}
              </div>
            ) : (
              <p className="mt-6 text-sm text-gray-500">No biography available yet.</p>
            )}

            {links.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {links.map((l) => (
                  <a
                    key={l.label}
                    href={l.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-1.5 text-sm font-semibold text-gray-300 transition hover:border-white/30 hover:text-white"
                  >
                    {l.label} <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ))}
              </div>
            )}
          </motion.div>
        </div>

        {/* Known for */}
        {knownFor.length > 0 && (
          <section className="mt-16">
            <h2 className="mb-5 font-cinzel text-xl font-bold sm:text-2xl">Known for</h2>
            <div className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-2 scrollbar-hide sm:mx-0 sm:px-0">
              {knownFor.map((c) => (
                <Link key={`${c.media_type}-${c.id}`} to={tmdbItemPath(c)} className="group w-32 shrink-0 sm:w-40">
                  <div className="relative aspect-[2/3] overflow-hidden rounded-2xl ring-1 ring-white/10 transition group-hover:-translate-y-1 group-hover:ring-red-500/50">
                    <img src={img(c.poster_path)} alt={c.title || c.name} loading="lazy" className="h-full w-full object-cover" />
                    {c.media_type === "tv" && (
                      <span className="absolute left-2 top-2 rounded-md bg-black/70 px-1.5 py-0.5 text-[10px] font-bold uppercase">TV</span>
                    )}
                  </div>
                  <p className="mt-2 line-clamp-1 text-sm font-semibold group-hover:text-red-400">{c.title || c.name}</p>
                  <p className="line-clamp-1 text-xs text-gray-500">{c.character || c.job || year(c)}</p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Filmography */}
        {departments.length > 0 && (
          <section className="mt-16">
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <h2 className="font-cinzel text-xl font-bold sm:text-2xl">Filmography</h2>
              <div className="flex gap-1.5">
                {[
                  { id: "all", label: "All" },
                  { id: "movie", label: "Movies" },
                  { id: "tv", label: "TV" },
                ].map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setMedia(m.id)}
                    aria-pressed={media === m.id}
                    className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      media === m.id ? "bg-white text-black" : "border border-white/10 text-gray-400 hover:text-white"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {departments.length > 1 && (
              <div className="mb-5 flex gap-2 overflow-x-auto scrollbar-hide">
                {departments.map((d) => (
                  <button
                    key={d.name}
                    onClick={() => setDept(d.name)}
                    aria-pressed={activeDept === d.name}
                    className={`shrink-0 cursor-pointer rounded-full border px-4 py-1.5 text-sm font-medium transition ${
                      activeDept === d.name ? "border-red-500/60 bg-red-500/10 text-white" : "border-white/10 text-gray-400 hover:text-white"
                    }`}
                  >
                    {d.name} <span className="text-gray-500">{d.credits.length}</span>
                  </button>
                ))}
              </div>
            )}

            <ul className="divide-y divide-white/5 overflow-hidden rounded-3xl border border-white/10 bg-white/[0.02]">
              {credits.length === 0 && <li className="p-6 text-sm text-gray-500">Nothing here.</li>}
              {credits.map((c) => (
                <li key={`${c.media_type}-${c.id}`}>
                  <Link to={tmdbItemPath(c)} className="group flex items-center gap-4 px-4 py-3 transition hover:bg-white/[0.04] sm:px-5">
                    <span className={`w-11 shrink-0 text-sm font-semibold tabular-nums ${year(c) ? "text-gray-500" : "text-red-400"}`}>
                      {year(c) || "TBA"}
                    </span>
                    <div className="aspect-[2/3] w-9 shrink-0 overflow-hidden rounded-md bg-white/5">
                      {c.poster_path && <img src={img(c.poster_path, "w92")} alt="" loading="lazy" className="h-full w-full object-cover" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold group-hover:text-red-400">{c.title || c.name}</p>
                      {c.roles.length > 0 && (
                        <p className="truncate text-xs text-gray-500">
                          {activeDept === "Acting" ? "as " : ""}
                          {c.roles.join(", ")}
                        </p>
                      )}
                    </div>
                    <span className="hidden shrink-0 items-center gap-1 text-xs text-gray-500 sm:flex">
                      {c.media_type === "tv" ? <Tv className="h-3.5 w-3.5" /> : <Film className="h-3.5 w-3.5" />}
                      {c.media_type === "tv" ? "TV" : "Movie"}
                    </span>
                    {c.vote_count > 20 && (
                      <span className="flex w-12 shrink-0 items-center justify-end gap-1 text-xs font-semibold text-gray-300">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" /> {c.vote_average.toFixed(1)}
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
};

export default PersonDetails;
