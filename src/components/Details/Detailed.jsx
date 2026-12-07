import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useGetMovieFullQuery } from "../../store/MovieDetailSlice";
import UserReviewsComponent from "./UserReviewsComponent";
import MediaTracker from "../Title/MediaTracker";
import {
  CastRail,
  CollectionLink,
  DetailError,
  DetailSkeleton,
  FactsCard,
  PosterGrid,
  Section,
  TitleHero,
  TrailerHost,
  WatchProviders,
} from "../Title/parts";
import { daysUntil, fmtDate } from "../../utils/dates";

const LANGS = new Intl.DisplayNames(["en"], { type: "language" });
const langName = (code) => {
  try {
    return code ? LANGS.of(code) : null;
  } catch {
    return code;
  }
};
const runtime = (m) => (m ? `${Math.floor(m / 60)}h ${m % 60}m` : null);
const money = (n) =>
  n > 0 ? new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1 }).format(n) : null;

/** Age rating for India, falling back to the US one. */
const certification = (releaseDates) => {
  const pick = (cc) =>
    releaseDates?.results
      ?.find((r) => r.iso_3166_1 === cc)
      ?.release_dates?.map((d) => d.certification)
      .find(Boolean);
  return pick("IN") || pick("US") || null;
};

const MovieDetails = () => {
  const { id } = useParams();
  const { data: movie, isLoading, isError, refetch } = useGetMovieFullQuery(id);
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [reviewsVersion, setReviewsVersion] = useState(0);
  const [editSignal, setEditSignal] = useState(0);

  useEffect(() => {
    if (movie?.title) document.title = `${movie.title} · philmyyshitt`;
    return () => {
      document.title = "philmyyshitt · Your film diary";
    };
  }, [movie?.title]);

  if (isLoading) return <DetailSkeleton />;
  if (isError || !movie) return <DetailError what="film" onRetry={refetch} />;

  const cast = (movie.credits?.cast || []).slice(0, 16);
  const crew = movie.credits?.crew || [];
  const directors = crew.filter((c) => c.job === "Director");
  const writers = [...new Map(crew.filter((c) => ["Screenplay", "Writer", "Story"].includes(c.job)).map((c) => [c.id, c])).values()].slice(0, 3);
  const videos = movie.videos?.results || [];
  const trailer =
    videos.find((v) => v.site === "YouTube" && v.type === "Trailer" && v.official) ||
    videos.find((v) => v.site === "YouTube" && v.type === "Trailer") ||
    videos.find((v) => v.site === "YouTube");
  const recs = ((movie.recommendations?.results?.length ? movie.recommendations.results : movie.similar?.results) || [])
    .filter((r) => r.poster_path)
    .slice(0, 10);
  const year = movie.release_date?.slice(0, 4);
  const upcoming = !movie.release_date || daysUntil(movie.release_date) > 0;
  const cert = certification(movie.release_dates);
  const keywords = (movie.keywords?.keywords || []).slice(0, 8);

  const media = {
    storeId: String(movie.id),
    tmdbId: movie.id,
    kind: "movie",
    title: movie.title,
    posterPath: movie.poster_path,
    genres: movie.genres?.map((g) => g.name) || [],
    runtime: movie.runtime,
    year: year ? Number(year) : null,
    language: movie.original_language,
    popularity: movie.popularity,
    voteAverage: movie.vote_average,
    actors: cast.slice(0, 3).map((c) => c.name),
    director: directors[0]?.name || null,
    upcoming,
  };

  return (
    <div className="min-h-screen bg-[#060608] font-inter text-white antialiased">
      <TitleHero
        kind="movie"
        title={movie.title}
        tagline={movie.tagline}
        backdropPath={movie.backdrop_path}
        posterPath={movie.poster_path}
        certification={cert}
        meta={[
          upcoming && movie.release_date ? `Releases ${fmtDate(movie.release_date)}` : year,
          runtime(movie.runtime),
          langName(movie.original_language),
        ]}
        badges={
          upcoming && movie.release_date && daysUntil(movie.release_date) > 0 ? (
            <span className="ml-1 rounded-full bg-gradient-to-r from-rose-500 to-red-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
              In {daysUntil(movie.release_date)} days
            </span>
          ) : null
        }
        voteAverage={movie.vote_average}
        voteCount={movie.vote_count}
        genres={movie.genres}
        overview={movie.overview}
        creditLabel="Directed by"
        credits={directors}
        trailerKey={trailer?.key}
        onPlayTrailer={() => setTrailerOpen(true)}
      />

      <div className="mx-auto grid max-w-7xl gap-12 px-5 pb-24 sm:px-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-14">
        <main className="min-w-0 space-y-14">
          <MediaTracker media={media} editSignal={editSignal} onReviewSaved={() => setReviewsVersion((v) => v + 1)} />

          {!upcoming && (
            <Section id="where-to-watch" title="Where to watch">
              <WatchProviders providers={movie["watch/providers"]?.results?.IN} />
            </Section>
          )}

          {cast.length > 0 && (
            <Section title="Cast">
              <CastRail cast={cast} />
            </Section>
          )}

          <Section title="Reviews" subtitle="From philmyyshitt members">
            <UserReviewsComponent
              movieId={String(movie.id)}
              refreshTrigger={reviewsVersion}
              onEdit={() => setEditSignal((n) => n + 1)}
              emptyHint={upcoming ? "Reviews open once the film is out." : "Be the first to share what you thought."}
            />
          </Section>

          {recs.length > 0 && (
            <Section title="More like this">
              <PosterGrid items={recs} kind="movie" />
            </Section>
          )}
        </main>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <FactsCard
            facts={[
              { label: "Release date", value: movie.release_date ? new Date(`${movie.release_date}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : null },
              { label: "Status", value: movie.status },
              { label: "Runtime", value: runtime(movie.runtime) },
              { label: "Original language", value: langName(movie.original_language) },
              { label: "Original title", value: movie.original_title !== movie.title ? movie.original_title : null },
              { label: "Written by", value: writers.map((w) => w.name).join(", ") },
              { label: "Budget", value: money(movie.budget) },
              { label: "Box office", value: money(movie.revenue) },
              { label: "Production", value: movie.production_companies?.slice(0, 3).map((c) => c.name).join(", ") },
              { label: "Country", value: movie.production_countries?.map((c) => c.name).join(", ") },
            ]}
            chips={
              keywords.length > 0 && (
                <div className="mt-6">
                  <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-white/35">Keywords</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {keywords.map((k) => (
                      <span key={k.id} className="rounded-full bg-white/[0.05] px-2.5 py-1 text-[12px] text-white/60 ring-1 ring-inset ring-white/[0.08]">
                        {k.name}
                      </span>
                    ))}
                  </div>
                </div>
              )
            }
            footer={<CollectionLink collection={movie.belongs_to_collection} />}
          />
        </div>
      </div>

      <TrailerHost videoKey={trailer?.key} open={trailerOpen} onClose={() => setTrailerOpen(false)} />
    </div>
  );
};

export default MovieDetails;
