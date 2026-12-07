import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Bookmark,
  Check,
  ChevronDown,
  Film,
  Link2,
  ListPlus,
  MessageCircle,
  Play,
  Sparkles,
  Star,
  UserPlus,
  Users,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { fetchUserProfile } from "../store/authSlice";
import Slider from "../components/UI/Slider";
import DomeGallery from "../components/UI/DomeGallery";
import Logo from "../components/Brand/Logo";
import { TMDB_API } from "../services/tmdb";

const IMG = (path, size = "w342") =>
  path ? `https://image.tmdb.org/t/p/${size}${path}` : null;

/* ------------------------------------------------------------------ */
/* Indian-cinema data (TMDB Discover)                                  */
/* ------------------------------------------------------------------ */

const daysAgo = (n) =>
  new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);

const QUERIES = {
  // Hindi films people are watching now
  trending: {
    with_original_language: "hi",
    region: "IN",
    sort_by: "popularity.desc",
    "primary_release_date.gte": daysAgo(540),
    "vote_count.gte": 10,
  },
  // Hindi releases from the last ~10 weeks
  inCinemas: {
    with_original_language: "hi",
    region: "IN",
    sort_by: "popularity.desc",
    "primary_release_date.gte": daysAgo(75),
    "primary_release_date.lte": daysAgo(0),
  },
  // Highest-rated Hindi films of all time
  classics: {
    with_original_language: "hi",
    sort_by: "vote_average.desc",
    "vote_count.gte": 300,
  },
  // Tamil, Telugu, Malayalam & Kannada hits
  south: {
    with_original_language: "ta|te|ml|kn",
    sort_by: "popularity.desc",
    "primary_release_date.gte": daysAgo(730),
    "vote_count.gte": 20,
  },
};

const discoverCache = new Map();

/** Fetches a TMDB Discover list once per page load. Returns { movies, loading }. */
function useDiscover(name) {
  const [state, setState] = useState(() => ({
    movies: discoverCache.get(name) || [],
    loading: !discoverCache.has(name),
  }));

  useEffect(() => {
    if (discoverCache.has(name)) return;
    let cancelled = false;
    const params = new URLSearchParams({
      language: "en-US",
      include_adult: "false",
      ...QUERIES[name],
    });
    fetch(`${TMDB_API}/discover/movie?${params}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((data) => {
        const movies = (data.results || []).filter((m) => m.poster_path);
        discoverCache.set(name, movies);
        if (!cancelled) setState({ movies, loading: false });
      })
      .catch(() => {
        if (!cancelled) setState({ movies: [], loading: false });
      });
    return () => {
      cancelled = true;
    };
  }, [name]);

  return state;
}

const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] },
  }),
};

const inView = {
  initial: "hidden",
  whileInView: "visible",
  viewport: { once: true, amount: 0.25 },
};

/* ------------------------------------------------------------------ */
/* Small building blocks                                               */
/* ------------------------------------------------------------------ */

const Eyebrow = ({ children }) => (
  <span className="inline-flex items-center gap-2 font-montserrat text-[11px] sm:text-xs font-semibold tracking-[0.3em] uppercase text-red-400">
    <span className="h-px w-6 bg-gradient-to-r from-transparent to-red-500" />
    {children}
  </span>
);

const SectionHeader = ({ eyebrow, title, accent, sub, align = "center", action }) => (
  <motion.div
    {...inView}
    variants={fadeUp}
    className={`mb-12 md:mb-16 flex flex-col gap-4 ${
      align === "center"
        ? "items-center text-center"
        : "md:flex-row md:items-end md:justify-between"
    }`}
  >
    <div className={align === "center" ? "max-w-3xl" : "max-w-2xl"}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="mt-4 font-cinzel text-3xl sm:text-4xl md:text-5xl font-bold leading-[1.1] text-white">
        {title}{" "}
        {accent && (
          <span className="bg-gradient-to-r from-red-500 via-rose-500 to-orange-400 bg-clip-text text-transparent">
            {accent}
          </span>
        )}
      </h2>
      {sub && (
        <p className="mt-4 font-montserrat text-base sm:text-lg text-gray-400 leading-relaxed">
          {sub}
        </p>
      )}
    </div>
    {action}
  </motion.div>
);

const PosterTile = ({ movie, className = "" }) => {
  const src = IMG(movie?.poster_path);
  return (
    <div
      className={`relative overflow-hidden rounded-xl bg-gradient-to-br from-gray-800 to-gray-900 ring-1 ring-white/10 ${className}`}
    >
      {src && (
        <img
          src={src}
          alt={movie?.title || ""}
          loading="lazy"
          className="h-full w-full object-cover"
        />
      )}
    </div>
  );
};

const Stars = ({ value = 4.5, size = "w-4 h-4" }) => (
  <div className="flex items-center gap-0.5">
    {[1, 2, 3, 4, 5].map((n) => (
      <Star
        key={n}
        className={`${size} ${
          value >= n
            ? "fill-amber-400 text-amber-400"
            : value >= n - 0.5
              ? "fill-amber-400/50 text-amber-400"
              : "text-gray-600"
        }`}
      />
    ))}
  </div>
);

/* ------------------------------------------------------------------ */
/* Poster marquee                                                      */
/* ------------------------------------------------------------------ */

const PosterMarquee = ({ movies }) => {
  const list = movies.length ? movies : Array.from({ length: 12 }, () => null);
  const row = [...list, ...list];
  return (
    <div className="relative overflow-hidden py-2 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
      <div className="cv-marquee flex w-max">
        {row.map((m, i) => (
          <Link
            key={i}
            to={m ? `/movie/${m.id}` : "#"}
            tabIndex={i >= list.length ? -1 : 0}
            aria-hidden={i >= list.length}
            className="group relative mr-4 sm:mr-5 block w-32 sm:w-40 md:w-44 shrink-0"
          >
            <PosterTile
              movie={m}
              className={`aspect-[2/3] transition duration-500 group-hover:-translate-y-1 group-hover:ring-red-500/60 ${
                m ? "" : "animate-pulse"
              }`}
            />
            {m && (
              <div className="pointer-events-none absolute inset-x-0 bottom-0 rounded-b-xl bg-gradient-to-t from-black/90 to-transparent p-3 opacity-0 transition group-hover:opacity-100">
                <p className="font-montserrat text-xs font-semibold text-white line-clamp-2">
                  {m.title}
                </p>
                <p className="mt-1 flex items-center gap-1 text-[11px] text-amber-400">
                  <Star className="h-3 w-3 fill-amber-400" />
                  {m.vote_average?.toFixed(1)}
                </p>
              </div>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Feature bento                                                       */
/* ------------------------------------------------------------------ */

const BentoCard = ({ icon: Icon, title, text, className = "", children, i = 0 }) => (
  <motion.div
    {...inView}
    custom={i}
    variants={fadeUp}
    className={`group relative flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-6 sm:p-8 transition-colors duration-500 hover:border-red-500/40 ${className}`}
  >
    <div className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-red-600/0 blur-3xl transition duration-700 group-hover:bg-red-600/20" />
    <div className="relative flex items-center gap-3">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-red-600 to-rose-600 shadow-lg shadow-red-900/40">
        <Icon className="h-5 w-5 text-white" />
      </div>
      <h3 className="font-cinzel text-lg sm:text-xl font-bold text-white">{title}</h3>
    </div>
    <p className="relative mt-4 font-montserrat text-sm sm:text-[15px] leading-relaxed text-gray-400">
      {text}
    </p>
    {children && <div className="relative mt-6 flex-1">{children}</div>}
  </motion.div>
);

const FeatureBento = ({ movies }) => {
  const [m0, m1, m2, m3, m4, m5] = movies;
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-6">
      {/* Diary / reviews — large */}
      <BentoCard
        i={0}
        icon={Star}
        title="Rate, review, remember"
        text="Mark films as watched, rate them in half-stars and write reviews your friends can like. Your whole film diary, in one place."
        className="md:col-span-4"
      >
        <div className="flex gap-4 rounded-2xl border border-white/10 bg-black/40 p-4 backdrop-blur">
          <PosterTile movie={m0} className="aspect-[2/3] w-20 sm:w-24 shrink-0" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate font-montserrat font-semibold text-white">
                {m0?.title || "Your next favourite"}
              </p>
              <span className="shrink-0 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-400">
                Watched
              </span>
            </div>
            <div className="mt-2">
              <Stars value={4.5} />
            </div>
            <p className="mt-3 font-montserrat text-sm italic leading-relaxed text-gray-300 line-clamp-3">
              “Full paisa vasool. The songs, the drama, that climax. Watched it
              with the whole family and we're still talking about it.”
            </p>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-gray-500">
              <span className="text-rose-400">♥</span> 24 found this helpful
            </p>
          </div>
        </div>
      </BentoCard>

      {/* Lists */}
      <BentoCard
        i={1}
        icon={ListPlus}
        title="Lists for every mood"
        text="A watchlist out of the box, plus as many custom lists as you like, public or private."
        className="md:col-span-2"
      >
        <div className="relative mx-auto h-40 w-44">
          <div className="absolute inset-0">
            {[m1, m2, m3].map((m, idx) => (
              <div
                key={idx}
                className="absolute top-0 left-1/2 w-24 transition-transform duration-500 group-hover:scale-105"
                style={{
                  transform: `translateX(-50%) translateX(${(idx - 1) * 46}px) rotate(${(idx - 1) * 9}deg)`,
                  zIndex: idx === 1 ? 2 : 1,
                }}
              >
                <PosterTile movie={m} className="aspect-[2/3] w-24 shadow-2xl shadow-black" />
              </div>
            ))}
          </div>
        </div>
      </BentoCard>

      {/* Social feed */}
      <BentoCard
        i={2}
        icon={Users}
        title="Follow your people"
        text="Follow friends and critics, and see what they watch and rate in your feed."
        className="md:col-span-2"
      >
        <ul className="space-y-3">
          {[
            { n: "Aarav", c: "from-sky-500 to-indigo-600", a: "rated", t: m3?.title, r: 5 },
            { n: "Ananya", c: "from-fuchsia-500 to-rose-600", a: "added", t: m4?.title },
            { n: "Kabir", c: "from-amber-500 to-orange-600", a: "reviewed", t: m5?.title },
          ].map((u) => (
            <li key={u.n} className="flex items-center gap-3 text-sm">
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${u.c} text-xs font-bold text-white`}
              >
                {u.n[0]}
              </span>
              <p className="min-w-0 truncate font-montserrat text-gray-400">
                <span className="font-semibold text-white">{u.n}</span> {u.a}{" "}
                <span className="text-gray-200">{u.t || "a new film"}</span>
              </p>
            </li>
          ))}
        </ul>
      </BentoCard>

      {/* Chat */}
      <BentoCard
        i={3}
        icon={MessageCircle}
        title="Talk films"
        text="Message other members directly and swap recommendations in real time."
        className="md:col-span-2"
      >
        <div className="space-y-2 font-montserrat text-sm">
          <div className="w-fit max-w-[85%] rounded-2xl rounded-bl-sm bg-white/10 px-4 py-2 text-gray-200">
            Yaar, have you seen {m1?.title || "it"} yet?
          </div>
          <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-gradient-to-r from-red-600 to-rose-600 px-4 py-2 text-white">
            Not yet! Adding it to my watchlist for Sunday.
          </div>
        </div>
      </BentoCard>

      {/* Recommendations */}
      <BentoCard
        i={4}
        icon={Sparkles}
        title="Picks that get you"
        text="Recommendations based on what you watch, rate and search for."
        className="md:col-span-2"
      >
        <div className="flex flex-wrap gap-2">
          {["Because you watched", "90s romance", "Masala entertainers", "Hidden gems"].map((t) => (
            <span
              key={t}
              className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 font-montserrat text-xs text-gray-300"
            >
              {t}
            </span>
          ))}
        </div>
      </BentoCard>

      {/* Share */}
      <BentoCard
        i={5}
        icon={Link2}
        title="Share with a link"
        text="Make a list public and send it to anyone. They can browse it without signing up."
        className="md:col-span-6"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-white/10 bg-black/40 px-4 py-3 font-mono text-xs sm:text-sm text-gray-400">
            <Link2 className="h-4 w-4 shrink-0 text-red-400" />
            <span className="truncate">philmyyshitt.app/list/90s-bollywood-classics</span>
            <span className="ml-auto hidden shrink-0 rounded-md bg-white/10 px-2 py-1 font-sans text-[11px] font-semibold text-white sm:inline">
              Copy
            </span>
          </div>
          <div className="flex -space-x-3">
            {[m2, m3, m4, m5, m0].map((m, idx) => (
              <PosterTile
                key={idx}
                movie={m}
                className="aspect-[2/3] w-10 sm:w-12 ring-2 ring-black"
              />
            ))}
          </div>
        </div>
      </BentoCard>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

const LandingPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const auth = useSelector((state) => state.auth);
  const trending = useDiscover("trending");
  const inCinemas = useDiscover("inCinemas");
  const classics = useDiscover("classics");
  const south = useDiscover("south");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token && !auth?.user) {
      dispatch(fetchUserProfile());
    }
  }, [dispatch, auth?.user]);

  const bentoMovies = classics.movies.length ? classics.movies : trending.movies;
  const ctaBackdrop = IMG(
    classics.movies.find((m) => m.backdrop_path)?.backdrop_path,
    "w1280",
  );

  const primaryAction = () => navigate(auth.user ? "/" : "/auth");
  const name = auth.user?.fullName || auth.user?.username;

  return (
    <div className="w-full overflow-x-hidden bg-[#050505] text-white font-montserrat">
      {/* ============================ HERO ============================ */}
      <section className="relative h-[100svh] min-h-[640px] w-full overflow-hidden">
        <div className="absolute inset-0 z-0">
          <DomeGallery />
        </div>

        {/* Cinematic scrim: darkens the centre for legibility, keeps edges alive */}
        <div className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(ellipse_60%_55%_at_50%_50%,rgba(0,0,0,0.88)_0%,rgba(0,0,0,0.65)_45%,rgba(0,0,0,0.15)_100%)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-48 bg-gradient-to-t from-[#050505] to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-32 bg-gradient-to-b from-black/80 to-transparent" />

        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-4 pt-16 text-center">
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/50 px-4 py-2 text-xs sm:text-sm font-medium text-gray-200 backdrop-blur-md"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
            </span>
            {name ? `Welcome back, ${name}` : "Made for Bollywood lovers"}
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-5xl font-cinzel text-[2.1rem] leading-[1.08] sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight drop-shadow-[0_4px_30px_rgba(0,0,0,0.8)]"
          >
            Your life in films,
            <br />
            <span className="bg-gradient-to-r from-red-500 via-rose-500 to-orange-400 bg-clip-text text-transparent">
              one day at a time.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.45 }}
            className="mt-6 max-w-xl text-base sm:text-lg text-gray-300 leading-relaxed drop-shadow"
          >
            From Friday releases to timeless classics, track every film you
            watch, rate it, build your lists, and share the masala with friends.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="pointer-events-auto mt-9 flex w-full max-w-sm flex-col gap-3 sm:max-w-none sm:w-auto sm:flex-row"
          >
            <button
              onClick={primaryAction}
              className="group inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-red-600 to-rose-600 px-8 py-4 text-base font-bold text-white shadow-[0_10px_40px_-10px_rgba(220,38,38,0.8)] transition hover:from-red-500 hover:to-rose-500 hover:shadow-[0_10px_50px_-6px_rgba(220,38,38,0.9)] focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
            >
              {auth.user ? "Open your diary" : "Start your film diary, it's free"}
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </button>
            <button
              onClick={() =>
                document.getElementById("features")?.scrollIntoView({ behavior: "smooth" })
              }
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-8 py-4 text-base font-semibold text-white backdrop-blur-md transition hover:border-white/40 hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            >
              <Play className="h-4 w-4 fill-white" />
              See how it works
            </button>
          </motion.div>

          <motion.ul
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.85 }}
            className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs sm:text-sm text-gray-400"
          >
            {["Free to use", "Bollywood, South & world cinema", "Share lists with a link"].map((t) => (
              <li key={t} className="flex items-center gap-1.5">
                <Check className="h-4 w-4 text-red-500" />
                {t}
              </li>
            ))}
          </motion.ul>
        </div>

        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          onClick={() =>
            document.getElementById("now-showing")?.scrollIntoView({ behavior: "smooth" })
          }
          aria-label="Scroll down"
          className="absolute bottom-6 left-1/2 z-20 -translate-x-1/2 cursor-pointer text-gray-400 transition hover:text-white"
        >
          <ChevronDown className="h-7 w-7 animate-bounce" />
        </motion.button>
      </section>

      {/* ======================== NOW SHOWING ========================= */}
      <section id="now-showing" className="relative py-16 md:py-20">
        <motion.p
          {...inView}
          variants={fadeUp}
          className="mb-8 text-center text-xs sm:text-sm font-semibold tracking-[0.3em] uppercase text-gray-500"
        >
          Trending in Bollywood
        </motion.p>
        {(trending.loading || trending.movies.length > 0) && (
          <PosterMarquee movies={trending.movies} />
        )}
      </section>

      {/* ========================== FEATURES ========================== */}
      <section id="features" className="relative py-20 md:py-28">
        <div className="pointer-events-none absolute left-1/2 top-24 h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-red-700/10 blur-[120px]" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Features"
            title="Everything a film lover"
            accent="needs."
            sub="From first-day-first-show plans to the review you can't stop thinking about, philmyyshitt keeps it all together."
          />
          <FeatureBento movies={bentoMovies} />
        </div>
      </section>

      {/* ========================= SHOWCASE ========================== */}
      <section className="relative py-20 md:py-28 bg-gradient-to-b from-[#050505] via-[#0b0b0f] to-[#050505]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-20">
          {[
            { data: inCinemas, eyebrow: "Now showing", title: "Fresh in", accent: "theatres", sub: "The latest Hindi releases everyone's talking about." },
            { data: classics, eyebrow: "Sadabahar", title: "Bollywood's", accent: "all-time greats", sub: "The highest-rated Hindi films, from DDLJ to Dangal." },
            { data: south, eyebrow: "Beyond Bollywood", title: "South", accent: "superhits", sub: "Tamil, Telugu, Malayalam and Kannada films taking over." },
          ]
            .filter((row) => row.data.loading || row.data.movies.length > 0)
            .map((row) => (
              <div key={row.eyebrow}>
                <SectionHeader
                  align="left"
                  eyebrow={row.eyebrow}
                  title={row.title}
                  accent={row.accent}
                  sub={row.sub}
                  action={
                    <Link
                      to="/movie"
                      className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-gray-300 transition hover:text-red-400"
                    >
                      Explore all
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                  }
                />
                <Slider movies={row.data.movies} loading={row.data.loading} />
              </div>
            ))}
        </div>
      </section>

      {/* ======================= HOW IT WORKS ======================== */}
      <section className="relative py-20 md:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="How it works"
            title="Up and running in"
            accent="a minute."
          />
          <div className="relative grid gap-6 md:grid-cols-3">
            <div className="pointer-events-none absolute left-[16%] right-[16%] top-8 hidden h-px bg-gradient-to-r from-transparent via-red-500/40 to-transparent md:block" />
            {[
              { icon: UserPlus, t: "Create your account", d: "Sign up free. A private watchlist is ready for you straight away." },
              { icon: Bookmark, t: "Log what you watch", d: "Save films, mark them watched, rate them and add a review." },
              { icon: Users, t: "Share and discover", d: "Follow friends, share lists, and get picks based on your taste." },
            ].map((s, i) => (
              <motion.div
                key={s.t}
                {...inView}
                custom={i}
                variants={fadeUp}
                className="relative flex flex-col items-center text-center"
              >
                <div className="relative mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-red-500/30 bg-[#0d0d10] shadow-[0_0_40px_-10px_rgba(220,38,38,0.6)]">
                  <s.icon className="h-7 w-7 text-red-400" />
                  <span className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-red-600 to-rose-600 text-[11px] font-bold">
                    {i + 1}
                  </span>
                </div>
                <h3 className="font-cinzel text-xl font-bold">{s.t}</h3>
                <p className="mt-3 max-w-xs text-sm sm:text-[15px] leading-relaxed text-gray-400">
                  {s.d}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================= FINAL CTA ========================= */}
      <section className="relative px-4 sm:px-6 lg:px-8 pb-24">
        <motion.div
          {...inView}
          variants={fadeUp}
          className="relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] border border-white/10"
        >
          {ctaBackdrop && (
            <img
              src={ctaBackdrop}
              alt=""
              aria-hidden
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover opacity-40"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-br from-red-950/90 via-black/85 to-black/95" />
          <div className="pointer-events-none absolute -bottom-32 left-1/2 h-72 w-[600px] -translate-x-1/2 rounded-full bg-red-600/30 blur-[100px]" />

          <div className="relative flex flex-col items-center px-6 py-16 sm:py-20 md:py-24 text-center">
            <Film className="mb-6 h-10 w-10 text-red-500" />
            <p className="mb-4 font-playfair text-lg sm:text-xl italic text-rose-200/90">
              “Picture abhi baaki hai, mere dost.”
            </p>
            <h2 className="max-w-3xl font-cinzel text-3xl sm:text-5xl md:text-6xl font-bold leading-[1.1]">
              Your next favourite film is{" "}
              <span className="bg-gradient-to-r from-red-500 via-rose-500 to-orange-400 bg-clip-text text-transparent">
                waiting.
              </span>
            </h2>
            <p className="mt-5 max-w-xl text-base sm:text-lg text-gray-300">
              Start your film diary today. It's free, and it only takes a minute.
            </p>
            <button
              onClick={primaryAction}
              className="group mt-10 inline-flex cursor-pointer items-center gap-2 rounded-full bg-white px-9 py-4 text-base sm:text-lg font-bold text-black transition hover:bg-red-50 hover:shadow-[0_10px_50px_-10px_rgba(255,255,255,0.6)] focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
            >
              {auth.user ? "Open your diary" : "Create your free account"}
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        </motion.div>
      </section>

      {/* =========================== FOOTER ========================== */}
      <footer className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <div>
            <Link to="/" aria-label="philmyyshitt home" className="inline-flex">
              <Logo size={34} />
            </Link>
            <p className="mt-3 max-w-sm text-sm text-gray-500">
              Your personal cinema diary. Track, rate, list and share the films you love.
            </p>
          </div>
          <nav className="flex flex-wrap gap-x-8 gap-y-3 text-sm text-gray-400">
            <Link to="/movie" className="transition hover:text-white">Movies</Link>
            <Link to="/social" className="transition hover:text-white">Social</Link>
            <Link to="/auth" className="transition hover:text-white">
              {auth.user ? "Account" : "Sign in"}
            </Link>
          </nav>
        </div>
        <div className="border-t border-white/5">
          <p className="mx-auto max-w-7xl px-4 py-5 text-xs text-gray-600 sm:px-6 lg:px-8">
            © {new Date().getFullYear()} philmyyshitt. Film data and images from{" "}
            <a
              href="https://www.themoviedb.org/"
              target="_blank"
              rel="noreferrer"
              className="text-gray-500 underline-offset-2 hover:text-gray-300 hover:underline"
            >
              TMDB
            </a>
            . This product uses the TMDB API but is not endorsed or certified by TMDB.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
