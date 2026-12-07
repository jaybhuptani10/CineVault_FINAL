import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useLocation, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { AnimatePresence, motion } from "framer-motion";
import axios from "axios";
import { formatDistanceToNow } from "date-fns";
import { ArrowLeft, CalendarDays, Eye, Heart, List as ListIcon, Lock, MapPin, MessageCircle, MessageSquareQuote, UserPlus, UserX } from "lucide-react";
import Avatar from "../components/UI/Avatar";
import { FollowButton } from "../components/Social/UserSearch";
import { getFollowing } from "../store/socialSlice";
import { titlePath } from "../utils/media";
import { EmptyState, PosterCard, VERDICTS, posterSrc, verdictOf } from "../components/Profile/profileParts";

const TABS = [
  { id: "diary", label: "Diary", icon: Eye },
  { id: "reviews", label: "Reviews", icon: MessageSquareQuote },
  { id: "favourites", label: "Favourites", icon: Heart },
  { id: "lists", label: "Lists", icon: ListIcon },
];

const Stat = ({ value, label }) => (
  <div className="rounded-2xl bg-white/[0.03] px-4 py-3 ring-1 ring-inset ring-white/[0.06]">
    <p className="font-jakarta text-2xl font-extrabold tracking-[-0.02em]">{value}</p>
    <p className="text-[12px] font-medium text-white/45">{label}</p>
  </div>
);

const Shell = ({ children }) => (
  <div className="min-h-screen bg-[#060608] pb-20 pt-16 font-inter text-white antialiased">{children}</div>
);

const UserProfile = () => {
  const { userId, username } = useParams();
  const identifier = userId || username;
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { user: me, isAuthenticated } = useSelector((s) => s.auth);
  const following = useSelector((s) => s.social.following);

  const [profile, setProfile] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | ok | private | missing | error
  const [stub, setStub] = useState(null);
  const [tab, setTab] = useState("diary");
  const [verdictFilter, setVerdictFilter] = useState("all");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!identifier) return;
    let cancelled = false;
    setStatus("loading");
    setTab("diary");
    setVerdictFilter("all");
    axios
      .get(`/user/profile/${encodeURIComponent(identifier)}`)
      .then((r) => {
        if (cancelled) return;
        setProfile(r.data);
        setStatus("ok");
      })
      .catch((err) => {
        if (cancelled) return;
        const res = err.response;
        if (res?.status === 403 && res.data?.code === "PRIVATE_PROFILE") {
          setStub(res.data.user || null);
          setStatus("private");
        } else if (res?.status === 404) setStatus("missing");
        else setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, [identifier, attempt]);

  // Follow state comes from my "following" list
  const myId = me?.userId;
  useEffect(() => {
    if (isAuthenticated && myId) dispatch(getFollowing(myId));
  }, [isAuthenticated, myId, dispatch]);

  const target = profile || stub;
  const targetId = target?.userId;
  const isFollowing = Array.isArray(following) && following.some((f) => f.userId === targetId);
  // Messaging is followers-only: allowed if either of you follows the other
  const [followsMe, setFollowsMe] = useState(false);
  useEffect(() => {
    setFollowsMe(false);
    if (!isAuthenticated || !myId || !targetId) return;
    let cancelled = false;
    axios
      .get(`/follow/${myId}/followers`)
      .then((r) => {
        const list = Array.isArray(r.data) ? r.data : r.data?.followers || [];
        if (!cancelled) setFollowsMe(list.some((f) => f.userId === targetId));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, myId, targetId]);
  const canMessage = isFollowing || followsMe;
  // Following / unfollowing changes the follower count — refresh it quietly
  const lastFollowing = useRef(isFollowing);
  useEffect(() => {
    if (lastFollowing.current === isFollowing || !targetId) return;
    lastFollowing.current = isFollowing;
    axios
      .get(`/user/profile/${targetId}`)
      .then((r) => setProfile((p) => (p && p.userId === r.data.userId ? { ...p, followersCount: r.data.followersCount } : p)))
      .catch(() => {});
  }, [isFollowing, targetId]);

  useEffect(() => {
    if (target) document.title = `${target.fullName || target.username} · philmyyshitt`;
    return () => {
      document.title = "philmyyshitt · Your film diary";
    };
  }, [target]);

  const movies = useMemo(() => profile?.movies || [], [profile]);
  const reviews = useMemo(() => movies.filter((m) => m.review && m.review.trim()), [movies]);
  const verdictCounts = useMemo(() => {
    const c = {};
    for (const m of movies) if (m.rating) c[m.rating] = (c[m.rating] || 0) + 1;
    return c;
  }, [movies]);
  const rated = Object.values(verdictCounts).reduce((a, b) => a + b, 0);
  const shownMovies = verdictFilter === "all" ? movies : movies.filter((m) => m.rating === verdictFilter);

  // Visiting your own public URL → your full profile
  if (myId && targetId && targetId === myId) return <Navigate to="/profile" replace />;

  const authHref = `/auth?redirect=${encodeURIComponent(location.pathname)}`;
  const actions = targetId && (
    <div className="flex flex-wrap gap-2">
      {isAuthenticated ? (
        <>
          <FollowButton userId={targetId} size="md" />
          {canMessage && (
          <Link
            to={`/messages/${targetId}`}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] px-5 py-2 text-sm font-bold text-white ring-1 ring-inset ring-white/10 transition hover:bg-white/[0.12]"
          >
            <MessageCircle className="h-4 w-4" /> Message
          </Link>
          )}
        </>
      ) : (
        <Link to={authHref} className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2 text-sm font-bold text-black hover:bg-white/90">
          <UserPlus className="h-4 w-4" /> Log in to follow
        </Link>
      )}
    </div>
  );

  const back = (
    <button onClick={() => (window.history.length > 1 ? navigate(-1) : navigate("/social"))} className="inline-flex cursor-pointer items-center gap-1.5 text-[13px] font-semibold text-white/50 hover:text-white">
      <ArrowLeft className="h-4 w-4" /> Back
    </button>
  );

  if (status === "loading")
    return (
      <Shell>
        <div className="mx-auto max-w-6xl px-5 pt-10 sm:px-8">
          <div className="flex items-center gap-5">
            <div className="h-24 w-24 animate-pulse rounded-full bg-white/[0.06] sm:h-28 sm:w-28" />
            <div className="flex-1 space-y-3">
              <div className="h-7 w-56 animate-pulse rounded-lg bg-white/[0.06]" />
              <div className="h-4 w-36 animate-pulse rounded bg-white/[0.05]" />
            </div>
          </div>
          <div className="mt-10 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {Array.from({ length: 12 }, (_, i) => (
              <div key={i} className="aspect-[2/3] animate-pulse rounded-xl bg-white/[0.05]" />
            ))}
          </div>
        </div>
      </Shell>
    );

  if (status === "private" || status === "missing" || status === "error")
    return (
      <Shell>
        <div className="mx-auto max-w-lg px-5 pt-10">
          {back}
          <div className="mt-6 rounded-3xl border border-white/[0.08] bg-white/[0.02] p-8 text-center">
            {status === "private" && stub ? (
              <>
                <Avatar user={stub} size="h-20 w-20" textSize="text-2xl" className="mx-auto" />
                <h1 className="mt-4 font-jakarta text-2xl font-extrabold tracking-[-0.02em]">{stub.fullName || stub.username}</h1>
                <p className="text-[14px] text-white/45">@{stub.username}</p>
                <div className="mx-auto mt-6 flex max-w-xs items-center gap-3 rounded-2xl bg-white/[0.04] p-4 text-left ring-1 ring-inset ring-white/[0.06]">
                  <Lock className="h-5 w-5 shrink-0 text-white/50" />
                  <p className="text-[13px] text-white/60">This profile is private. Their diary, lists and favourites are only visible to them.</p>
                </div>
                <div className="mt-6 flex justify-center">{actions}</div>
              </>
            ) : (
              <>
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.05]">
                  <UserX className="h-6 w-6 text-white/50" />
                </div>
                <h1 className="mt-4 font-jakarta text-xl font-bold">{status === "missing" ? "No one here" : "Couldn't load this profile"}</h1>
                <p className="mt-1 text-sm text-white/45">
                  {status === "missing" ? "This account doesn't exist or the link is wrong." : "Check your connection and try again."}
                </p>
                <div className="mt-6 flex justify-center gap-2">
                  {status === "error" && (
                    <button onClick={() => setAttempt((a) => a + 1)} className="cursor-pointer rounded-full bg-white px-5 py-2 text-sm font-semibold text-black">
                      Try again
                    </button>
                  )}
                  <Link to="/social" className="rounded-full bg-white/[0.06] px-5 py-2 text-sm font-semibold ring-1 ring-inset ring-white/10">
                    Find people
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </Shell>
    );

  const p = profile;
  const joined = p.joinedAt ? new Date(p.joinedAt).toLocaleDateString("en-IN", { month: "long", year: "numeric" }) : null;
  const firstName = (p.fullName || p.username || "").split(" ")[0];
  const counts = { diary: movies.length, reviews: reviews.length, favourites: p.favourites?.length || 0, lists: p.lists?.length || 0 };

  return (
    <Shell>
      {/* Banner */}
      <div className="relative h-40 overflow-hidden sm:h-52">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_0%,rgba(244,63,94,0.35),transparent_60%),radial-gradient(ellipse_at_90%_20%,rgba(251,146,60,0.22),transparent_55%)]" />
        {movies[0]?.poster && <img src={posterSrc(movies[0].poster, "w780")} alt="" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-25 blur-2xl" />}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#060608]/40 to-[#060608]" />
        <div className="relative mx-auto max-w-6xl px-5 pt-5 sm:px-8">{back}</div>
      </div>

      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Header */}
        <div className="relative z-10 -mt-16 flex flex-col gap-5 sm:-mt-20 sm:flex-row sm:items-end">
          <div className="w-fit self-start rounded-full bg-[#060608] p-1.5">
            <Avatar user={p} size="h-28 w-28 sm:h-32 sm:w-32" textSize="text-4xl" />
          </div>
          <div className="min-w-0 flex-1 sm:pb-2">
            <h1 className="font-jakarta text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">{p.fullName || p.username}</h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[14px] text-white/50">
              <span>@{p.username}</span>
              {p.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" /> {p.location}
                </span>
              )}
              {joined && (
                <span className="flex items-center gap-1">
                  <CalendarDays className="h-3.5 w-3.5" /> Joined {joined}
                </span>
              )}
            </div>
          </div>
          <div className="sm:pb-2">{actions}</div>
        </div>

        {p.bio && <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-white/75">{p.bio}</p>}
        {Array.isArray(p.interests) && p.interests.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {p.interests.map((i) => (
              <span key={i} className="rounded-full bg-white/[0.05] px-3 py-1 text-[12.5px] font-medium text-white/70 ring-1 ring-inset ring-white/[0.08]">
                {i}
              </span>
            ))}
          </div>
        )}

        {/* Stats */}
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat value={p.moviesWatched ?? movies.length} label="Watched" />
          <Stat value={reviews.length} label="Reviews" />
          <Stat value={p.followersCount || 0} label="Followers" />
          <Stat value={p.followingCount || 0} label="Following" />
        </div>

        {rated > 0 && (
          <div className="mt-4 rounded-2xl bg-white/[0.02] p-4 ring-1 ring-inset ring-white/[0.06]">
            <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-white/40">{firstName}&apos;s verdicts</p>
            <div className="mt-3 flex h-2.5 overflow-hidden rounded-full bg-white/[0.05]">
              {VERDICTS.map((v) =>
                verdictCounts[v.value] ? <div key={v.value} className={v.bar} style={{ width: `${(verdictCounts[v.value] / rated) * 100}%` }} title={`${v.label}: ${verdictCounts[v.value]}`} /> : null,
              )}
            </div>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-white/55">
              {VERDICTS.filter((v) => verdictCounts[v.value]).map((v) => (
                <span key={v.value}>
                  {v.emoji} {v.label} <span className="text-white/35">{verdictCounts[v.value]}</span>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="sticky top-16 z-20 -mx-5 mt-10 border-b border-white/[0.08] bg-[#060608]/85 px-5 backdrop-blur-xl sm:-mx-8 sm:px-8">
          <div role="tablist" className="flex gap-1 overflow-x-auto scrollbar-hide">
            {TABS.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(t.id)}
                  className={`relative flex shrink-0 cursor-pointer items-center gap-2 px-3.5 py-4 text-[14px] font-semibold transition-colors ${active ? "text-white" : "text-white/45 hover:text-white/80"}`}
                >
                  <t.icon className="h-4 w-4" />
                  {t.label}
                  {counts[t.id] > 0 && <span className={`rounded-full px-1.5 text-[11px] ${active ? "bg-white/15" : "bg-white/[0.06]"}`}>{counts[t.id]}</span>}
                  {active && <motion.span layoutId="user-profile-tab" className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-gradient-to-r from-rose-400 to-orange-300" />}
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-8">
          <AnimatePresence mode="wait">
            <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
              {tab === "diary" &&
                (movies.length === 0 ? (
                  <EmptyState icon={Eye} title="Nothing logged yet" text={`${firstName} hasn't marked anything as watched.`} />
                ) : (
                  <>
                    <div className="mb-5 flex flex-wrap gap-2">
                      {[{ value: "all", label: "All", emoji: "" }, ...VERDICTS.filter((v) => verdictCounts[v.value])].map((v) => (
                        <button
                          key={v.value}
                          onClick={() => setVerdictFilter(v.value)}
                          className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition ${
                            verdictFilter === v.value ? "bg-white text-black" : "bg-white/[0.05] text-white/60 ring-1 ring-inset ring-white/[0.08] hover:text-white"
                          }`}
                        >
                          {v.emoji && `${v.emoji} `}
                          {v.label}
                        </button>
                      ))}
                    </div>
                    <div className="grid grid-cols-3 gap-x-3 gap-y-5 sm:grid-cols-4 lg:grid-cols-6">
                      {shownMovies.map((m) => {
                        const v = verdictOf(m.rating);
                        return (
                          <PosterCard
                            key={m.id}
                            to={titlePath(m.id)}
                            poster={posterSrc(m.poster)}
                            title={m.title}
                            badge={v && <span className="absolute right-1.5 top-1.5 rounded-full bg-black/70 px-1.5 py-0.5 text-[12px] backdrop-blur" title={v.label}>{v.emoji}</span>}
                          >
                            {m.watchedAt && <p className="text-[11.5px] text-white/35">{formatDistanceToNow(new Date(m.watchedAt), { addSuffix: true })}</p>}
                          </PosterCard>
                        );
                      })}
                    </div>
                  </>
                ))}

              {tab === "reviews" &&
                (reviews.length === 0 ? (
                  <EmptyState icon={MessageSquareQuote} title="No reviews yet" text={`When ${firstName} writes about a film, it'll show up here.`} />
                ) : (
                  <div className="grid gap-4 lg:grid-cols-2">
                    {reviews.map((m) => {
                      const v = verdictOf(m.rating);
                      return (
                        <Link key={m.id} to={titlePath(m.id)} className="group flex gap-4 rounded-2xl bg-white/[0.02] p-4 ring-1 ring-inset ring-white/[0.06] transition hover:bg-white/[0.04]">
                          {m.poster ? (
                            <img src={posterSrc(m.poster, "w185")} alt="" className="h-28 w-[74px] shrink-0 rounded-lg object-cover" />
                          ) : (
                            <div className="h-28 w-[74px] shrink-0 rounded-lg bg-white/[0.05]" />
                          )}
                          <div className="min-w-0">
                            <p className="truncate font-jakarta font-semibold group-hover:text-rose-200">{m.title}</p>
                            {v && <span className={`mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11.5px] font-semibold ring-1 ring-inset ${v.chip}`}>{v.emoji} {v.label}</span>}
                            <p className="mt-2 line-clamp-4 text-[14px] leading-relaxed text-white/70">{m.review}</p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                ))}

              {tab === "favourites" &&
                (!p.favourites?.length ? (
                  <EmptyState icon={Heart} title="No favourites pinned" text={`${firstName} hasn't picked their all-time favourites yet.`} />
                ) : (
                  <div className="grid grid-cols-3 gap-x-3 gap-y-5 sm:grid-cols-4 lg:grid-cols-6">
                    {p.favourites.map((f) => (
                      <PosterCard key={f.movieId} to={titlePath(f.movieId)} poster={posterSrc(f.posterUrl)} title={f.movieTitle}>
                        {f.movieYear && <p className="text-[11.5px] text-white/35">{f.movieYear}</p>}
                      </PosterCard>
                    ))}
                  </div>
                ))}

              {tab === "lists" &&
                (!p.lists?.length ? (
                  <EmptyState icon={ListIcon} title="No public lists" text={`${firstName} hasn't shared any lists yet.`} />
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {p.lists.map((l) => (
                      <Link key={l.listId} to={`/list/${l.listId}`} className="group overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.02] transition hover:border-white/20">
                        <div className="relative h-28 overflow-hidden bg-white/[0.03]">
                          {l.coverImage ? (
                            <img src={posterSrc(l.coverImage, "w500")} alt="" className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(ellipse_at_top,rgba(244,63,94,0.2),transparent_70%)]">
                              <ListIcon className="h-6 w-6 text-white/25" />
                            </div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                        </div>
                        <div className="p-4">
                          <p className="truncate font-jakarta font-semibold group-hover:text-rose-200">{l.name}</p>
                          <p className="mt-0.5 text-[12px] text-white/40">
                            {l.movieCount || 0} titles{l.updatedAt ? ` · updated ${formatDistanceToNow(new Date(l.updatedAt), { addSuffix: true })}` : ""}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </Shell>
  );
};

export default UserProfile;
