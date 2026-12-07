import React, { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Layers, Star } from "lucide-react";
import { useGetCollectionQuery } from "../store/MovieDetailSlice";
import { fmtDate } from "../utils/dates";

const img = (path, size = "w342") => (path ? `https://image.tmdb.org/t/p/${size}${path}` : null);

/** A TMDB collection (film series), e.g. "Dhoom Collection". */
const CollectionDetails = () => {
  const { id } = useParams();
  const { data: c, isLoading, isError, refetch } = useGetCollectionQuery(id);

  useEffect(() => {
    if (c?.name) document.title = `${c.name} · philmyyshitt`;
    return () => {
      document.title = "philmyyshitt · Your film diary";
    };
  }, [c?.name]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#050505] px-4 pt-28">
        <div className="mx-auto h-64 max-w-7xl animate-pulse rounded-3xl bg-white/5" />
      </div>
    );
  }
  if (isError || !c) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#050505] text-gray-400">
        <p>Couldn't load this collection.</p>
        <button onClick={refetch} className="cursor-pointer rounded-full border border-white/15 px-5 py-2 text-sm font-semibold text-white hover:bg-white/5">
          Try again
        </button>
      </div>
    );
  }

  // Release order; undated (unreleased) parts go last
  const parts = [...(c.parts || [])].sort((a, b) =>
    (a.release_date || "9999").localeCompare(b.release_date || "9999"),
  );
  const backdrop = img(c.backdrop_path, "w1280");

  return (
    <div className="min-h-screen bg-[#050505] pb-24 text-white">
      <div className="relative">
        <div className="absolute inset-0 h-[60vh] overflow-hidden">
          {backdrop && <img src={backdrop} alt="" className="h-full w-full object-cover opacity-50" />}
          <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/70 to-[#050505]/20" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 pt-24 sm:px-6 lg:px-8">
          <button onClick={() => window.history.back()} className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-gray-400 hover:text-white">
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          <div className="mt-10 flex flex-col gap-8 md:flex-row md:items-end">
            {c.poster_path && (
              <img src={img(c.poster_path)} alt={c.name} className="w-40 rounded-2xl shadow-2xl ring-1 ring-white/15 sm:w-52" />
            )}
            <div className="max-w-3xl pb-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold ring-1 ring-white/10">
                <Layers className="h-3.5 w-3.5" /> Collection · {parts.length} films
              </span>
              <h1 className="mt-4 font-cinzel text-3xl font-bold sm:text-5xl">{c.name}</h1>
              {c.overview && <p className="mt-4 leading-relaxed text-gray-300">{c.overview}</p>}
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-14 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {parts.map((m, i) => (
            <Link key={m.id} to={`/movie/${m.id}`} className="group">
              <div className="relative aspect-[2/3] overflow-hidden rounded-2xl bg-white/5 ring-1 ring-white/10 transition group-hover:-translate-y-1 group-hover:ring-red-500/50">
                {m.poster_path && <img src={img(m.poster_path)} alt={m.title} loading="lazy" className="h-full w-full object-cover" />}
                <span className="absolute left-2.5 top-2.5 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-bold backdrop-blur">#{i + 1}</span>
              </div>
              <p className="mt-3 line-clamp-1 text-sm font-bold group-hover:text-red-400">{m.title}</p>
              <p className="mt-0.5 flex items-center gap-2 text-xs text-gray-500">
                {m.release_date ? fmtDate(m.release_date) : "Date TBA"}
                {m.vote_count > 0 && (
                  <span className="flex items-center gap-1">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" /> {m.vote_average.toFixed(1)}
                  </span>
                )}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CollectionDetails;
