import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { CalendarClock, Clock, Star, Tv } from "lucide-react";
import { useGetTvDetailsQuery, useGetTvSeasonQuery } from "../store/MovieDetailSlice";
import { daysUntil, fmtDate } from "../utils/dates";
import { tvStoreId } from "../utils/media";
import MediaTracker from "../components/Title/MediaTracker";
import UserReviewsComponent from "../components/Details/UserReviewsComponent";
import {
  CastRail,
  DetailError,
  DetailSkeleton,
  FactsCard,
  PosterGrid,
  Section,
  TitleHero,
  TrailerHost,
  WatchProviders,
} from "../components/Title/parts";

const still = (path) => (path ? `https://image.tmdb.org/t/p/w300${path}` : null);
const LANGS = new Intl.DisplayNames(["en"], { type: "language" });
const langName = (code) => {
  try {
    return code ? LANGS.of(code) : null;
  } catch {
    return code;
  }
};
const STATUS = {
  "Returning Series": { label: "Returning", cls: "bg-emerald-400/15 text-emerald-200 ring-emerald-400/30" },
  "In Production": { label: "In production", cls: "bg-sky-400/15 text-sky-200 ring-sky-400/30" },
  Planned: { label: "Planned", cls: "bg-sky-400/15 text-sky-200 ring-sky-400/30" },
  Ended: { label: "Ended", cls: "bg-white/10 text-white/70 ring-white/15" },
  Canceled: { label: "Cancelled", cls: "bg-red-400/15 text-red-200 ring-red-400/30" },
};

/* ------------------------------------------------------------------ */
/* Episodes                                                            */
/* ------------------------------------------------------------------ */

const Episodes = ({ tvId, season }) => {
  const { data, isFetching, isError } = useGetTvSeasonQuery({ tvId, season });
  if (isFetching && !data) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-24 animate-pulse rounded-2xl bg-white/[0.04]" />
        ))}
      </div>
    );
  }
  if (isError) return <p className="text-sm text-white/45">Couldn't load episodes.</p>;
  const eps = data?.episodes || [];
  if (!eps.length) return <p className="text-sm text-white/45">No episode details yet.</p>;

  return (
    <ol className="divide-y divide-white/[0.06] overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.02]">
      {eps.map((ep) => {
        const days = daysUntil(ep.air_date);
        const upcoming = days !== null && days > 0;
        const src = still(ep.still_path);
        return (
          <li key={ep.id} className="flex gap-4 p-3 transition hover:bg-white/[0.03] sm:p-4">
            <div className="relative aspect-video w-32 shrink-0 overflow-hidden rounded-xl bg-white/[0.05] sm:w-44">
              {src ? (
                <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <Tv className="h-5 w-5 text-white/20" />
                </div>
              )}
              <span className="absolute left-1.5 top-1.5 rounded-md bg-black/75 px-1.5 py-0.5 text-[11px] font-bold backdrop-blur">E{ep.episode_number}</span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="text-[15px] font-semibold text-white">{ep.name}</h4>
                {upcoming && <span className="rounded-full bg-rose-500/20 px-2 py-0.5 text-[11px] font-semibold text-rose-200 ring-1 ring-inset ring-rose-400/30">Upcoming</span>}
              </div>
              <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-white/40">
                {ep.air_date && <span>{upcoming ? `Airs ${fmtDate(ep.air_date)}` : fmtDate(ep.air_date)}</span>}
                {ep.runtime ? (
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" /> {ep.runtime}m
                  </span>
                ) : null}
                {ep.vote_count > 0 && (
                  <span className="flex items-center gap-1">
                    <Star className="h-3 w-3 fill-amber-300 text-amber-300" /> {ep.vote_average.toFixed(1)}
                  </span>
                )}
              </p>
              {ep.overview && <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-white/55">{ep.overview}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
};

/* ------------------------------------------------------------------ */

const TvDetails = () => {
  const { id } = useParams();
  const { data: show, isLoading, isError, refetch } = useGetTvDetailsQuery(id);
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [season, setSeason] = useState(null);
  const [reviewsVersion, setReviewsVersion] = useState(0);
  const [editSignal, setEditSignal] = useState(0);

  const seasons = useMemo(() => (show?.seasons || []).filter((s) => s.season_number > 0 && s.episode_count > 0), [show]);

  // Default to the latest season that has started airing
  useEffect(() => {
    if (!seasons.length) return;
    const aired = seasons.filter((s) => !s.air_date || daysUntil(s.air_date) <= 0);
    setSeason((aired[aired.length - 1] || seasons[0]).season_number);
  }, [seasons]);

  useEffect(() => {
    if (show?.name) document.title = `${show.name} · philmyyshitt`;
    return () => {
      document.title = "philmyyshitt · Your film diary";
    };
  }, [show?.name]);

  if (isLoading) return <DetailSkeleton />;
  if (isError || !show) return <DetailError what="show" onRetry={refetch} />;

  const startYear = show.first_air_date?.slice(0, 4);
  const ended = show.status === "Ended" || show.status === "Canceled";
  const endYear = ended ? show.last_air_date?.slice(0, 4) : null;
  const years = startYear ? (endYear && endYear !== startYear ? `${startYear}–${endYear}` : show.in_production || !ended ? `${startYear}–` : startYear) : null;
  const cert =
    show.content_ratings?.results?.find((r) => r.iso_3166_1 === "IN")?.rating ||
    show.content_ratings?.results?.find((r) => r.iso_3166_1 === "US")?.rating;
  const videos = show.videos?.results || [];
  const trailer = videos.find((v) => v.site === "YouTube" && v.type === "Trailer") || videos.find((v) => v.site === "YouTube");
  const cast = (show.credits?.cast || []).slice(0, 16);
  const recs = (show.recommendations?.results || []).filter((r) => r.poster_path).slice(0, 10);
  const next = show.next_episode_to_air;
  const nextIn = next?.air_date ? daysUntil(next.air_date) : null;
  const status = STATUS[show.status];
  const upcoming = !show.first_air_date || daysUntil(show.first_air_date) > 0;

  const media = {
    storeId: tvStoreId(show.id),
    tmdbId: show.id,
    kind: "tv",
    title: show.name,
    posterPath: show.poster_path,
    genres: show.genres?.map((g) => g.name) || [],
    runtime: show.episode_run_time?.[0] || null,
    year: startYear ? Number(startYear) : null,
    language: show.original_language,
    popularity: show.popularity,
    voteAverage: show.vote_average,
    actors: cast.slice(0, 3).map((a) => a.name),
    director: show.created_by?.[0]?.name || null,
    upcoming: false, // shows can always be tracked
  };

  return (
    <div className="min-h-screen bg-[#060608] font-inter text-white antialiased">
      <TitleHero
        kind="tv"
        title={show.name}
        tagline={show.tagline}
        backdropPath={show.backdrop_path}
        posterPath={show.poster_path}
        certification={cert}
        meta={[
          upcoming && show.first_air_date ? `Premieres ${fmtDate(show.first_air_date)}` : years,
          show.number_of_seasons > 0 && `${show.number_of_seasons} season${show.number_of_seasons > 1 ? "s" : ""}`,
          show.number_of_episodes > 0 && `${show.number_of_episodes} episodes`,
        ]}
        badges={
          status && (
            <span className={`ml-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${status.cls}`}>{status.label}</span>
          )
        }
        voteAverage={show.vote_average}
        voteCount={show.vote_count}
        genres={show.genres}
        overview={show.overview}
        creditLabel="Created by"
        credits={show.created_by || []}
        trailerKey={trailer?.key}
        onPlayTrailer={() => setTrailerOpen(true)}
      />

      <div className="mx-auto grid max-w-7xl gap-12 px-5 pb-24 sm:px-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-14">
        <main className="min-w-0 space-y-14">
          {next?.air_date && nextIn !== null && nextIn >= 0 && (
            <div className="flex items-center gap-4 rounded-3xl border border-rose-400/20 bg-gradient-to-r from-rose-500/[0.12] via-rose-500/[0.04] to-transparent p-5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-500/15">
                <CalendarClock className="h-6 w-6 text-rose-300" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-rose-300/90">Next episode</p>
                <p className="mt-0.5 truncate font-jakarta font-semibold">
                  S{next.season_number} · E{next.episode_number}
                  {next.name && next.name !== `Episode ${next.episode_number}` ? ` · ${next.name}` : ""}
                </p>
              </div>
              <div className="text-right">
                <p className="font-jakarta text-lg font-bold">{nextIn === 0 ? "Today" : nextIn === 1 ? "Tomorrow" : `${nextIn} days`}</p>
                <p className="text-[12px] text-white/45">{fmtDate(next.air_date)}</p>
              </div>
            </div>
          )}

          <MediaTracker media={media} editSignal={editSignal} onReviewSaved={() => setReviewsVersion((v) => v + 1)} />

          <Section id="where-to-watch" title="Where to watch">
            <WatchProviders providers={show["watch/providers"]?.results?.IN} />
          </Section>

          {seasons.length > 0 && season !== null && (
            <Section title="Episodes">
              <div className="-mx-5 mb-4 flex gap-2 overflow-x-auto px-5 pb-1 scrollbar-hide sm:mx-0 sm:px-0">
                {seasons.map((s) => {
                  const active = season === s.season_number;
                  return (
                    <button
                      key={s.id}
                      onClick={() => setSeason(s.season_number)}
                      aria-pressed={active}
                      className={`shrink-0 cursor-pointer rounded-xl px-4 py-2 text-left ring-1 ring-inset transition ${
                        active ? "bg-white text-black ring-white" : "bg-white/[0.03] text-white/75 ring-white/10 hover:bg-white/[0.07]"
                      }`}
                    >
                      <p className="text-[14px] font-semibold">{s.name || `Season ${s.season_number}`}</p>
                      <p className={`text-[12px] ${active ? "text-black/55" : "text-white/40"}`}>
                        {s.episode_count} ep{s.episode_count > 1 ? "s" : ""}
                        {s.air_date ? ` · ${s.air_date.slice(0, 4)}` : ""}
                      </p>
                    </button>
                  );
                })}
              </div>
              <Episodes tvId={id} season={season} />
            </Section>
          )}

          {cast.length > 0 && (
            <Section title="Cast">
              <CastRail cast={cast} />
            </Section>
          )}

          <Section title="Reviews" subtitle="From philmyyshitt members">
            <UserReviewsComponent movieId={tvStoreId(show.id)} refreshTrigger={reviewsVersion} onEdit={() => setEditSignal((n) => n + 1)} />
          </Section>

          {recs.length > 0 && (
            <Section title="More like this">
              <PosterGrid items={recs} kind="tv" />
            </Section>
          )}
        </main>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <FactsCard
            facts={[
              { label: "First aired", value: show.first_air_date ? fmtDate(show.first_air_date) : null },
              { label: "Last aired", value: show.last_air_date && show.last_air_date !== show.first_air_date ? fmtDate(show.last_air_date) : null },
              { label: "Status", value: status?.label || show.status },
              { label: "Episode length", value: show.episode_run_time?.[0] ? `${show.episode_run_time[0]} min` : null },
              { label: "Original language", value: langName(show.original_language) },
              { label: "Original name", value: show.original_name !== show.name ? show.original_name : null },
              { label: "Type", value: show.type },
              { label: "Production", value: show.production_companies?.slice(0, 3).map((c) => c.name).join(", ") },
            ]}
            chips={
              show.networks?.length > 0 && (
                <div className="mt-6">
                  <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-white/35">Network</p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    {show.networks.map((n) =>
                      n.logo_path ? (
                        <span key={n.id} title={n.name} className="rounded-lg bg-white px-2.5 py-1.5">
                          <img src={`https://image.tmdb.org/t/p/w92${n.logo_path}`} alt={n.name} className="h-4 w-auto object-contain" />
                        </span>
                      ) : (
                        <span key={n.id} className="rounded-full bg-white/[0.05] px-2.5 py-1 text-[12px] text-white/70">
                          {n.name}
                        </span>
                      ),
                    )}
                  </div>
                </div>
              )
            }
          />
        </div>
      </div>

      <TrailerHost videoKey={trailer?.key} open={trailerOpen} onClose={() => setTrailerOpen(false)} />
    </div>
  );
};

export default TvDetails;
