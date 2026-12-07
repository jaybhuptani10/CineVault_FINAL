import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { BarChart3, CalendarDays, Clapperboard, Clock, Megaphone, RefreshCw, Users } from "lucide-react";

// Average verdict comes back on a 1–4 scale (skip → perfection)
const VERDICT_LABELS = [
  { min: 3.5, emoji: "🏆", label: "Perfection" },
  { min: 2.5, emoji: "👍", label: "Go for it" },
  { min: 1.5, emoji: "🍿", label: "Time pass" },
  { min: 0, emoji: "🙅", label: "Skip" },
];
const verdictFor = (avg) => VERDICT_LABELS.find((v) => avg >= v.min);

const Tile = ({ icon: Icon, label, value, hint }) => (
  <div className="rounded-2xl bg-white/[0.03] p-5 ring-1 ring-inset ring-white/[0.06]">
    <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-white/40">
      <Icon className="h-3.5 w-3.5" /> {label}
    </div>
    <p className="mt-3 font-jakarta text-3xl font-extrabold tracking-[-0.03em]">{value}</p>
    {hint && <p className="mt-1 text-[13px] text-white/45">{hint}</p>}
  </div>
);

const Bars = ({ title, icon: Icon, rows, unit }) => {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <section className="rounded-3xl bg-white/[0.02] p-5 ring-1 ring-inset ring-white/[0.06] sm:p-6">
      <h3 className="flex items-center gap-2 font-jakarta text-[15px] font-bold">
        <Icon className="h-4 w-4 text-white/50" /> {title}
      </h3>
      {rows.length === 0 ? (
        <p className="mt-4 text-sm text-white/40">Not enough data yet.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {rows.map((r) => (
            <li key={r.label}>
              <div className="flex items-baseline justify-between gap-3 text-[14px]">
                {r.to ? (
                  <Link to={r.to} className="truncate font-medium text-white/85 hover:text-rose-200">{r.label}</Link>
                ) : (
                  <span className="truncate font-medium text-white/85">{r.label}</span>
                )}
                <span className="shrink-0 tabular-nums text-white/45">
                  {r.value} {unit}
                  {r.extra && <span className="ml-1.5">{r.extra}</span>}
                </span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                <div className="h-full rounded-full bg-gradient-to-r from-rose-500 to-orange-300" style={{ width: `${(r.value / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

const StatsPanel = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setError(false);
    Promise.all([axios.get("/api/analytics/overview"), axios.get("/api/analytics/genres"), axios.get("/api/analytics/people")])
      .then(([o, g, p]) => !cancelled && setData({ stats: o.data.stats, genres: g.data.genreStats || [], people: p.data }))
      .catch(() => !cancelled && setError(true));
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  if (error)
    return (
      <div className="rounded-3xl border border-dashed border-white/10 px-6 py-14 text-center">
        <p className="font-semibold">Couldn't load your stats</p>
        <button onClick={() => setAttempt((a) => a + 1)} className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full bg-white px-5 py-2 text-sm font-semibold text-black">
          <RefreshCw className="h-4 w-4" /> Try again
        </button>
      </div>
    );

  if (!data)
    return (
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-32 animate-pulse rounded-2xl bg-white/[0.04]" />
        ))}
      </div>
    );

  const { stats, genres, people } = data;
  if (!stats?.totalWatched)
    return (
      <div className="rounded-3xl border border-dashed border-white/10 px-6 py-16 text-center">
        <BarChart3 className="mx-auto h-8 w-8 text-white/25" />
        <p className="mt-3 font-jakarta text-lg font-semibold">Your stats will show up here</p>
        <p className="mx-auto mt-1 max-w-sm text-sm text-white/45">Mark a few films or shows as watched and we'll chart your taste: hours, genres, favourite actors and directors.</p>
      </div>
    );

  const v = stats.averageRating ? verdictFor(stats.averageRating) : null;
  const hours = stats.totalWatchTimeHours;
  const since = stats.firstWatchedAt ? new Date(stats.firstWatchedAt).toLocaleDateString("en-IN", { month: "short", year: "numeric" }) : null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tile icon={Clapperboard} label="Watched" value={stats.totalWatched} hint={since ? `since ${since}` : undefined} />
        <Tile
          icon={Clock}
          label="Watch time"
          value={hours >= 48 ? `${Math.round(hours / 24)}d` : `${hours}h`}
          hint={stats.averageRuntime ? `~${stats.averageRuntime} min a title` : undefined}
        />
        <Tile icon={CalendarDays} label="This year" value={stats.watchedThisYear} hint={`${stats.watchedThisMonth} this month`} />
        <Tile icon={Megaphone} label="Usual verdict" value={v ? v.emoji : "—"} hint={v ? `${v.label} · ${stats.averageRating.toFixed(1)}/4` : "Rate a few titles"} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Bars
          title="Top genres"
          icon={BarChart3}
          unit="titles"
          rows={genres.slice(0, 6).map((g) => ({ label: g.genre, value: g.watchedCount, extra: g.watchTimeHours ? `· ${g.watchTimeHours}h` : "" }))}
        />
        <Bars
          title="Directors you keep returning to"
          icon={Clapperboard}
          unit="titles"
          rows={(people.topDirectors || []).slice(0, 6).map((d) => ({ label: d.name, value: d.moviesWatched }))}
        />
      </div>
      <Bars
        title="Actors you've watched most"
        icon={Users}
        unit="titles"
        rows={(people.topActors || []).slice(0, 8).map((a) => ({ label: a.name, value: a.moviesWatched }))}
      />
    </div>
  );
};

export default StatsPanel;
