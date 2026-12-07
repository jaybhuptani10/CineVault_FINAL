import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { AnimatePresence, motion } from "framer-motion";
import axios from "axios";
import { toast } from "react-toastify";
import { formatDistanceToNow } from "date-fns";
import {
  BarChart3,
  Bookmark,
  CalendarDays,
  Camera,
  Check,
  Eye,
  Heart,
  List as ListIcon,
  Loader2,
  Lock,
  MapPin,
  MessageSquareQuote,
  Pencil,
  Plus,
  Share2,
  Sparkles,
  Star,
  Trash2,
  Tv,
  X,
} from "lucide-react";
import { fetchUserProfile } from "../../store/authSlice";
import { fetchUserMovies, fetchUserStats } from "../../store/userSlice";
import { fetchFavorites } from "../../store/favouriteMoviesSlice";
import { fetchUserActivity } from "../../store/userActivitySlice";
import { createNewList, fetchUserLists } from "../../store/listsSlice";
import { getFollowers, getFollowing } from "../../store/socialSlice";
import { updateUserProfile } from "../auth/authService";
import FavouriteMovieModal from "./FavouriteMovieModal";
import ShareModal from "./ShareModal";
import StatsPanel from "./StatsPanel";
import { DialogPanel } from "../UI/Dialog";
import Avatar from "../UI/Avatar";
import { FollowButton } from "../Social/UserSearch";
import { isTvId, titlePath } from "../../utils/media";
import { ACTIVITY, EmptyState, GhostLink, PosterCard, PrimaryLink, VERDICTS, posterSrc, verdictOf } from "./profileParts";

/* ------------------------------------------------------------------ */
/* Shared bits                                                         */
/* ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ */
/* Modals                                                              */
/* ------------------------------------------------------------------ */

// Shared modern dialog shell
const Modal = DialogPanel;

const PeopleModal = ({ title, people, onClose }) => (
  <Modal title={title} onClose={onClose} width="max-w-md">
    {people.length ? (
      <ul className="p-2">
        {people.map((u) => (
          <li key={u.userId}>
            <Link to={`/profile/${u.userId}`} onClick={onClose} className="flex items-center gap-3 rounded-2xl px-3 py-2.5 transition hover:bg-white/[0.05]">
              <Avatar user={u} size="h-10 w-10" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-semibold">{u.fullName || u.username}</p>
                <p className="truncate text-[12px] text-white/40">@{u.username}</p>
              </div>
              <FollowButton userId={u.userId} />
            </Link>
          </li>
        ))}
      </ul>
    ) : (
      <p className="px-6 py-12 text-center text-sm text-white/45">Nobody here yet.</p>
    )}
  </Modal>
);

const SUGGESTED_INTERESTS = ["Bollywood", "South cinema", "Hollywood", "K-Drama", "Thriller", "Romance", "Comedy", "Action", "Horror", "Sci-fi"];

const EditProfileModal = ({ user, onClose, onSaved }) => {
  const [form, setForm] = useState({
    fullName: user?.fullName || "",
    bio: user?.bio || "",
    location: user?.location || "",
    interests: Array.isArray(user?.interests) ? user.interests : [],
    isPrivate: user?.privacy?.profileVisibility === "private",
  });
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState(user?.profilePic || "");
  const [custom, setCustom] = useState("");
  const [saving, setSaving] = useState(false);
  const fileRef = useRef(null);

  const toggle = (name) =>
    setForm((f) => {
      const has = f.interests.some((i) => i.toLowerCase() === name.toLowerCase());
      if (has) return { ...f, interests: f.interests.filter((i) => i.toLowerCase() !== name.toLowerCase()) };
      if (f.interests.length >= 5) {
        toast.info("Pick up to 5 interests", { toastId: "max-int" });
        return f;
      }
      return { ...f, interests: [...f.interests, name] };
    });

  const onFile = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) return toast.error("Please choose an image");
    if (file.size > 10 * 1024 * 1024) return toast.error("Image must be smaller than 10 MB");
    setPhoto(file);
    setPreview(URL.createObjectURL(file));
  };

  const save = async (e) => {
    e.preventDefault();
    if (!form.fullName.trim()) return toast.error("Name can't be empty");
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("fullName", form.fullName.trim());
      fd.append("bio", form.bio.trim());
      fd.append("location", form.location.trim());
      fd.append("interests", JSON.stringify(form.interests));
      fd.append("profileVisibility", form.isPrivate ? "private" : "public");
      if (photo) fd.append("profilePic", photo);
      await updateUserProfile(user.userId || user._id, fd);
      toast.success("Profile updated");
      onSaved();
    } catch (err) {
      toast.error(err.response?.data?.error || "Couldn't update your profile");
    } finally {
      setSaving(false);
    }
  };

  const input =
    "w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 text-[15px] text-white placeholder-white/25 transition focus:border-white/25 focus:bg-white/[0.06] focus:outline-none focus:ring-4 focus:ring-rose-500/15";

  return (
    <Modal title="Edit profile" onClose={onClose}>
      <form onSubmit={save} className="space-y-5 p-6">
        <div className="flex items-center gap-4">
          <button type="button" onClick={() => fileRef.current?.click()} className="group relative h-20 w-20 shrink-0 cursor-pointer overflow-hidden rounded-full ring-2 ring-white/10" aria-label="Change photo">
            {preview ? <img src={preview} alt="" className="h-full w-full object-cover" /> : <Avatar user={user} size="h-20 w-20" textSize="text-2xl" />}
            <span className="absolute inset-0 flex items-center justify-center bg-black/55 opacity-0 transition group-hover:opacity-100">
              <Camera className="h-5 w-5" />
            </span>
          </button>
          <div>
            <p className="text-[14px] font-semibold">Profile photo</p>
            <button type="button" onClick={() => fileRef.current?.click()} className="mt-1 cursor-pointer text-[13px] font-semibold text-rose-300 hover:text-rose-200">
              Upload a new photo
            </button>
          </div>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFile} />
        </div>

        <div>
          <label htmlFor="ep-name" className="mb-2 block text-[13px] font-medium text-white/70">Name</label>
          <input id="ep-name" maxLength={60} value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className={`${input} h-12`} />
        </div>
        <div>
          <label htmlFor="ep-bio" className="mb-2 block text-[13px] font-medium text-white/70">Bio</label>
          <textarea id="ep-bio" rows={3} maxLength={300} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} placeholder="What kind of films do you love?" className={`${input} resize-none py-3`} />
        </div>
        <div>
          <label htmlFor="ep-loc" className="mb-2 block text-[13px] font-medium text-white/70">City</label>
          <input id="ep-loc" maxLength={60} value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Mumbai" className={`${input} h-12`} />
        </div>
        <div>
          <div className="mb-2 flex items-baseline justify-between">
            <span className="text-[13px] font-medium text-white/70">Interests</span>
            <span className="text-[12px] text-white/35">{form.interests.length}/5</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {[...SUGGESTED_INTERESTS, ...form.interests.filter((i) => !SUGGESTED_INTERESTS.includes(i))].map((name) => {
              const on = form.interests.includes(name);
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => toggle(name)}
                  aria-pressed={on}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1.5 text-[13px] font-medium transition ${
                    on ? "bg-white text-black" : "bg-white/[0.05] text-white/60 ring-1 ring-inset ring-white/[0.08] hover:text-white"
                  }`}
                >
                  {on && <Check className="h-3.5 w-3.5" />}
                  {name}
                </button>
              );
            })}
          </div>
          <div className="mt-3 flex gap-2">
            <input
              value={custom}
              onChange={(e) => setCustom(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  if (custom.trim()) toggle(custom.trim().slice(0, 30));
                  setCustom("");
                }
              }}
              placeholder="Add your own…"
              aria-label="Add your own interest"
              className={`${input} h-10 text-[14px]`}
            />
          </div>
        </div>

        <div className="flex items-start justify-between gap-4 rounded-2xl bg-white/[0.03] p-4 ring-1 ring-inset ring-white/[0.06]">
          <div>
            <p className="flex items-center gap-2 text-[14px] font-semibold">
              <Lock className="h-4 w-4 text-white/50" /> Private profile
            </p>
            <p className="mt-1 text-[12.5px] leading-relaxed text-white/45">
              Only you can see your diary, lists, favourites and followers. Your activity stays out of friends' feeds. Reviews on title pages stay public.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={form.isPrivate}
            aria-label="Private profile"
            onClick={() => setForm({ ...form, isPrivate: !form.isPrivate })}
            className={`relative mt-0.5 h-7 w-12 shrink-0 cursor-pointer rounded-full transition-colors ${form.isPrivate ? "bg-rose-500" : "bg-white/15"}`}
          >
            <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${form.isPrivate ? "left-6" : "left-1"}`} />
          </button>
        </div>

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="h-12 flex-1 cursor-pointer rounded-xl text-sm font-semibold text-white/70 ring-1 ring-inset ring-white/10 hover:bg-white/[0.05]">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="inline-flex h-12 flex-[2] cursor-pointer items-center justify-center gap-2 rounded-xl bg-white text-sm font-semibold text-black transition hover:bg-white/90 disabled:opacity-60">
            {saving && <Loader2 className="h-4 w-4 animate-spin" />} Save changes
          </button>
        </div>
      </form>
    </Modal>
  );
};

const NewListModal = ({ onClose, onCreate }) => {
  const [name, setName] = useState("");
  const [isPrivate, setIsPrivate] = useState(false);
  const [saving, setSaving] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      await onCreate(name.trim(), isPrivate);
      onClose();
    } finally {
      setSaving(false);
    }
  };
  return (
    <Modal title="New list" onClose={onClose} width="max-w-md">
      <form onSubmit={submit} className="space-y-5 p-6">
        <div>
          <label htmlFor="nl-name" className="mb-2 block text-[13px] font-medium text-white/70">Name</label>
          <input
            id="nl-name"
            autoFocus
            maxLength={60}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Sunday night thrillers"
            className="h-12 w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 text-[15px] text-white placeholder-white/25 focus:border-white/25 focus:outline-none focus:ring-4 focus:ring-rose-500/15"
          />
        </div>
        <label className="flex cursor-pointer items-center justify-between rounded-xl bg-white/[0.03] px-4 py-3 ring-1 ring-inset ring-white/[0.08]">
          <span>
            <span className="block text-[14px] font-semibold">Private list</span>
            <span className="block text-[12px] text-white/45">Only you can see it</span>
          </span>
          <input type="checkbox" checked={isPrivate} onChange={(e) => setIsPrivate(e.target.checked)} className="h-5 w-5 accent-rose-500" />
        </label>
        <button type="submit" disabled={saving || !name.trim()} className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-white text-sm font-semibold text-black disabled:opacity-50">
          {saving && <Loader2 className="h-4 w-4 animate-spin" />} Create list
        </button>
      </form>
    </Modal>
  );
};

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

const TABS = [
  { id: "diary", label: "Diary", icon: Eye },
  { id: "reviews", label: "Reviews", icon: MessageSquareQuote },
  { id: "watchlist", label: "Watchlist", icon: Bookmark },
  { id: "lists", label: "Lists", icon: ListIcon },
  { id: "favourites", label: "Favourites", icon: Heart },
  { id: "activity", label: "Activity", icon: Sparkles },
  { id: "stats", label: "Stats", icon: BarChart3 },
];

const Profile = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const { userMovies, loading: moviesLoading } = useSelector((s) => s.user);
  const stats = useSelector((s) => s.user.stats);
  const favorites = useSelector((s) => s.favorites.favorites) || [];
  const activity = useSelector((s) => s.userActivity.items) || [];
  const lists = useSelector((s) => s.lists.lists) || [];
  const { followers, following } = useSelector((s) => s.social);
  const userId = user?.userId || user?._id;

  const [tab, setTab] = useState("diary");
  const [verdictFilter, setVerdictFilter] = useState("all");
  const [modal, setModal] = useState(null); // edit | share | followers | following | newList | addFav
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!userId) return;
    Promise.allSettled([
      dispatch(fetchUserMovies()),
      dispatch(fetchUserStats()),
      dispatch(fetchFavorites()),
      dispatch(fetchUserActivity()),
      dispatch(fetchUserLists(userId)),
      dispatch(getFollowers(userId)),
      dispatch(getFollowing(userId)),
    ]).finally(() => setLoaded(true));
  }, [dispatch, userId]);

  useEffect(() => {
    document.title = user?.fullName ? `${user.fullName} · philmyyshitt` : "Your profile · philmyyshitt";
    return () => {
      document.title = "philmyyshitt · Your film diary";
    };
  }, [user?.fullName]);

  const movies = useMemo(() => (Array.isArray(userMovies) ? userMovies : []), [userMovies]);
  const watched = useMemo(
    () => movies.filter((m) => m.status === "watched").sort((a, b) => new Date(b.watchedAt || 0) - new Date(a.watchedAt || 0)),
    [movies],
  );
  const reviews = useMemo(() => watched.filter((m) => m.review).sort((a, b) => new Date(b.reviewAt || 0) - new Date(a.reviewAt || 0)), [watched]);
  const watchlist = lists.find((l) => l.name === "Watchlist");
  // Quick picks for "Add favourites": films (not shows) from your diary, best verdicts first
  const favouriteSuggestions = useMemo(() => {
    const rank = { perfection: 0, "go-for-it": 1, "time-pass": 2, skip: 3 };
    return watched
      .filter((m) => !isTvId(m.movieId))
      .sort((a, b) => (rank[a.rating] ?? 4) - (rank[b.rating] ?? 4))
      .slice(0, 12)
      .map((m) => ({ id: m.movieId, title: m.title, year: m.releaseYear ? String(m.releaseYear) : "", poster: m.poster }));
  }, [watched]);
  const otherLists = lists.filter((l) => l.name !== "Watchlist");
  const verdictCounts = VERDICTS.map((v) => ({ ...v, count: watched.filter((m) => m.rating === v.value).length }));
  const rated = verdictCounts.reduce((n, v) => n + v.count, 0);
  const shown = verdictFilter === "all" ? watched : watched.filter((m) => m.rating === verdictFilter);
  const followersList = Array.isArray(followers) ? followers : [];
  const followingList = Array.isArray(following) ? following : [];

  const bannerPoster = posterSrc(favorites[0]?.posterUrl || watched[0]?.poster, "w780");
  const joined = user?.joinedAt ? new Date(user.joinedAt).toLocaleDateString("en-IN", { month: "long", year: "numeric" }) : null;

  const counts = {
    diary: watched.length,
    reviews: reviews.length,
    watchlist: watchlist?.movies?.length || 0,
    lists: otherLists.length,
    favourites: favorites.length,
    activity: activity.length,
  };

  const removeFavourite = async (movieId) => {
    try {
      await axios.delete(`/user/favorites/${movieId}`);
      dispatch(fetchFavorites());
      toast.info("Removed from favourites");
    } catch {
      toast.error("Couldn't remove that");
    }
  };

  const createList = async (name, isPrivate) => {
    try {
      await dispatch(createNewList({ name, description: "", isPrivate, userId })).unwrap();
      toast.success("List created");
    } catch {
      toast.error("Couldn't create the list");
      throw new Error("create failed");
    }
  };

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#060608]">
        <Loader2 className="h-6 w-6 animate-spin text-white/40" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#060608] pb-24 font-inter text-white antialiased">
      {/* Banner */}
      <div aria-hidden className="relative h-56 overflow-hidden sm:h-72">
        {bannerPoster ? (
          <img src={bannerPoster} alt="" className="h-full w-full scale-110 object-cover object-center opacity-50 blur-2xl" />
        ) : (
          <div className="h-full w-full bg-[radial-gradient(ellipse_at_20%_20%,rgba(244,63,94,0.35),transparent_55%),radial-gradient(ellipse_at_80%_10%,rgba(249,115,22,0.22),transparent_50%)]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-[#060608]/40 via-[#060608]/40 to-[#060608]" />
      </div>

      <div className="relative mx-auto -mt-28 max-w-6xl px-5 sm:-mt-32 sm:px-8">
        {/* Header */}
        <motion.header initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-6 md:flex-row md:items-end">
          <div className="relative w-fit">
            <Avatar user={user} size="h-28 w-28 sm:h-36 sm:w-36" textSize="text-5xl" className="!ring-4 !ring-[#060608] shadow-2xl" />
            <button
              onClick={() => setModal("edit")}
              aria-label="Change profile photo"
              className="absolute bottom-1 right-1 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white text-black shadow-lg transition hover:scale-105"
            >
              <Camera className="h-4 w-4" />
            </button>
          </div>

          <div className="min-w-0 flex-1">
            <h1 className="font-jakarta text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">{user.fullName}</h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[14px] text-white/50">
              <span>@{user.username}</span>
              {user.privacy?.profileVisibility === "private" && (
                <span className="flex items-center gap-1 rounded-full bg-white/[0.06] px-2 py-0.5 text-[12px] font-semibold text-white/60">
                  <Lock className="h-3 w-3" /> Private
                </span>
              )}
              {user.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" /> {user.location}
                </span>
              )}
              {joined && (
                <span className="flex items-center gap-1">
                  <CalendarDays className="h-3.5 w-3.5" /> Joined {joined}
                </span>
              )}
            </div>
            {user.bio && <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-white/75">{user.bio}</p>}
            {Array.isArray(user.interests) && user.interests.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {user.interests.map((i) => (
                  <span key={i} className="rounded-full bg-white/[0.06] px-3 py-1 text-[12px] font-medium text-white/70 ring-1 ring-inset ring-white/10">
                    {i}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <button onClick={() => setModal("edit")} className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-black transition hover:bg-white/90">
              <Pencil className="h-4 w-4" /> Edit profile
            </button>
            <button
              onClick={() => setModal("share")}
              aria-label="Share profile"
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/[0.06] ring-1 ring-inset ring-white/10 transition hover:bg-white/[0.12]"
            >
              <Share2 className="h-4 w-4" />
            </button>
          </div>
        </motion.header>

        {/* Stats */}
        <div className="mt-8 grid grid-cols-3 gap-px overflow-hidden rounded-2xl bg-white/[0.06] ring-1 ring-white/[0.08] sm:grid-cols-6">
          {[
            { label: "Films", value: stats?.totalWatched ?? watched.length, onClick: () => setTab("diary") },
            { label: "This year", value: stats?.watchedThisYear ?? 0, onClick: () => setTab("diary") },
            { label: "Reviews", value: reviews.length, onClick: () => setTab("reviews") },
            { label: "Lists", value: otherLists.length, onClick: () => setTab("lists") },
            { label: "Followers", value: followersList.length, onClick: () => setModal("followers") },
            { label: "Following", value: followingList.length, onClick: () => setModal("following") },
          ].map((s) => (
            <button key={s.label} onClick={s.onClick} className="cursor-pointer bg-[#0b0b0e] px-4 py-4 text-left transition hover:bg-[#111116]">
              <p className="font-jakarta text-2xl font-bold tabular-nums">{s.value}</p>
              <p className="mt-0.5 text-[12px] font-medium text-white/45">{s.label}</p>
            </button>
          ))}
        </div>

        {/* Taste profile */}
        {rated > 0 && (
          <div className="mt-4 rounded-2xl bg-white/[0.02] p-4 ring-1 ring-white/[0.06]">
            <div className="flex items-center justify-between">
              <p className="text-[13px] font-semibold text-white/70">Your verdicts</p>
              <p className="text-[12px] text-white/35">{rated} rated</p>
            </div>
            <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-white/[0.06]">
              {verdictCounts.map((v) => v.count > 0 && <span key={v.value} className={v.bar} style={{ width: `${(v.count / rated) * 100}%` }} />)}
            </div>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[12px] text-white/55">
              {verdictCounts.map((v) => (
                <span key={v.value} className="flex items-center gap-1.5">
                  <span className={`h-2 w-2 rounded-full ${v.bar}`} /> {v.emoji} {v.label} <span className="text-white/35">{v.count}</span>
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
                  className={`relative flex shrink-0 cursor-pointer items-center gap-2 px-3.5 py-4 text-[14px] font-semibold transition-colors ${
                    active ? "text-white" : "text-white/45 hover:text-white/80"
                  }`}
                >
                  <t.icon className="h-4 w-4" />
                  {t.label}
                  {counts[t.id] > 0 && <span className={`rounded-full px-1.5 text-[11px] ${active ? "bg-white/15" : "bg-white/[0.06]"}`}>{counts[t.id]}</span>}
                  {active && <motion.span layoutId="profile-tab" className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-gradient-to-r from-rose-400 to-orange-300" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div className="pt-8">
          {!loaded && moviesLoading ? (
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
              {Array.from({ length: 12 }, (_, i) => (
                <div key={i} className="aspect-[2/3] animate-pulse rounded-xl bg-white/[0.05]" />
              ))}
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
                {/* Diary */}
                {tab === "diary" &&
                  (watched.length === 0 ? (
                    <EmptyState
                      icon={Eye}
                      title="Your diary is empty"
                      text="Mark films and shows as watched and give your verdict. They'll show up here."
                      action={
                        <>
                          <PrimaryLink to="/movie">Find a film</PrimaryLink>
                          <GhostLink to="/tv">Browse shows</GhostLink>
                        </>
                      }
                    />
                  ) : (
                    <>
                      <div className="mb-6 flex gap-2 overflow-x-auto scrollbar-hide">
                        {[{ value: "all", label: "All", count: watched.length }, ...verdictCounts].map((v) => {
                          const active = verdictFilter === v.value;
                          return (
                            <button
                              key={v.value}
                              onClick={() => setVerdictFilter(v.value)}
                              aria-pressed={active}
                              className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition ${
                                active ? "bg-white text-black" : "bg-white/[0.05] text-white/60 ring-1 ring-inset ring-white/[0.08] hover:text-white"
                              }`}
                            >
                              {v.emoji && <span aria-hidden>{v.emoji}</span>}
                              {v.label}
                              <span className={active ? "text-black/50" : "text-white/35"}>{v.count}</span>
                            </button>
                          );
                        })}
                      </div>
                      {shown.length === 0 ? (
                        <p className="py-12 text-center text-sm text-white/45">Nothing with this verdict yet.</p>
                      ) : (
                        <div className="grid grid-cols-3 gap-x-3 gap-y-6 sm:grid-cols-4 lg:grid-cols-6">
                          {shown.map((m) => {
                            const v = verdictOf(m.rating);
                            return (
                              <PosterCard
                                key={m.movieId}
                                to={titlePath(m.movieId)}
                                poster={posterSrc(m.poster)}
                                title={m.title}
                                badge={
                                  <>
                                    {v && <span className="absolute left-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-lg bg-black/70 text-sm backdrop-blur" title={v.label}>{v.emoji}</span>}
                                    {m.isFavourite && (
                                      <span className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-lg bg-black/70 backdrop-blur">
                                        <Heart className="h-3.5 w-3.5 fill-rose-400 text-rose-400" />
                                      </span>
                                    )}
                                    {isTvId(m.movieId) && <span className="absolute bottom-1.5 left-1.5 rounded-md bg-black/70 px-1.5 py-0.5 text-[10px] font-bold backdrop-blur">TV</span>}
                                  </>
                                }
                              >
                                <p className="text-[12px] text-white/40">{m.watchedAt ? formatDistanceToNow(new Date(m.watchedAt), { addSuffix: true }) : m.releaseYear}</p>
                              </PosterCard>
                            );
                          })}
                        </div>
                      )}
                    </>
                  ))}

                {/* Reviews */}
                {tab === "reviews" &&
                  (reviews.length === 0 ? (
                    <EmptyState icon={MessageSquareQuote} title="No reviews yet" text="Write a few lines about a film you've watched. Your friends will see it in their feed." action={<PrimaryLink to="/movie">Find a film to review</PrimaryLink>} />
                  ) : (
                    <div className="space-y-3">
                      {reviews.map((m) => {
                        const v = verdictOf(m.rating);
                        return (
                          <Link key={m.movieId} to={titlePath(m.movieId)} className="group flex gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4 transition hover:border-white/15">
                            <div className="aspect-[2/3] w-16 shrink-0 overflow-hidden rounded-lg bg-white/5 sm:w-20">
                              {m.poster && <img src={posterSrc(m.poster, "w185")} alt="" className="h-full w-full object-cover" />}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="font-jakarta text-[16px] font-semibold group-hover:text-rose-200">{m.title}</p>
                                {m.releaseYear && <span className="text-[13px] text-white/35">{m.releaseYear}</span>}
                                {v && (
                                  <span className={`ml-auto rounded-full px-2.5 py-0.5 text-[12px] font-semibold ring-1 ring-inset ${v.chip}`}>
                                    {v.emoji} {v.label}
                                  </span>
                                )}
                              </div>
                              <p className="mt-2 line-clamp-3 text-[14px] leading-relaxed text-white/75">{m.review}</p>
                              {m.reviewAt && <p className="mt-2 text-[12px] text-white/35">{formatDistanceToNow(new Date(m.reviewAt), { addSuffix: true })}</p>}
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  ))}

                {/* Watchlist */}
                {tab === "watchlist" &&
                  (!watchlist?.movies?.length ? (
                    <EmptyState icon={Bookmark} title="Your watchlist is empty" text="Save films and shows you want to watch next with “Save to list”." action={<PrimaryLink to="/movie?tab=upcoming">See what's coming</PrimaryLink>} />
                  ) : (
                    <div className="grid grid-cols-3 gap-x-3 gap-y-6 sm:grid-cols-4 lg:grid-cols-6">
                      {[...watchlist.movies]
                        .sort((a, b) => new Date(b.addedAt || 0) - new Date(a.addedAt || 0))
                        .map((m) => (
                          <PosterCard key={m.movieId} to={titlePath(m.movieId)} poster={posterSrc(m.poster)} title={m.title}>
                            {m.addedAt && <p className="text-[12px] text-white/40">Added {formatDistanceToNow(new Date(m.addedAt), { addSuffix: true })}</p>}
                          </PosterCard>
                        ))}
                    </div>
                  ))}

                {/* Lists */}
                {tab === "lists" && (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <button
                      onClick={() => setModal("newList")}
                      className="flex min-h-[184px] cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-white/15 text-white/60 transition hover:border-white/30 hover:bg-white/[0.02] hover:text-white"
                    >
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/[0.06]">
                        <Plus className="h-5 w-5" />
                      </span>
                      <span className="text-sm font-semibold">New list</span>
                    </button>
                    {otherLists.map((l) => {
                      const posters = (l.movies || []).slice(0, 4);
                      return (
                        <Link key={l.listId} to={`/lists/${l.listId}`} className="group overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.02] transition hover:border-white/20">
                          <div className="relative flex h-28 overflow-hidden bg-white/[0.03]">
                            {posters.length ? (
                              posters.map((m) => (
                                <div key={m.movieId} className="h-full flex-1">
                                  <img src={posterSrc(m.poster, "w185")} alt="" className="h-full w-full object-cover" />
                                </div>
                              ))
                            ) : l.coverImage ? (
                              <img src={posterSrc(l.coverImage, "w500")} alt="" className="h-full w-full object-cover" />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(ellipse_at_top,rgba(244,63,94,0.2),transparent_70%)]">
                                <ListIcon className="h-6 w-6 text-white/25" />
                              </div>
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                          </div>
                          <div className="p-4">
                            <div className="flex items-center gap-2">
                              <p className="truncate font-jakarta font-semibold group-hover:text-rose-200">{l.name}</p>
                              {l.isPrivate && <Lock className="h-3.5 w-3.5 shrink-0 text-white/35" />}
                            </div>
                            <p className="mt-0.5 text-[12px] text-white/40">
                              {l.movieCount || l.movies?.length || 0} titles{l.updatedAt ? ` · updated ${formatDistanceToNow(new Date(l.updatedAt), { addSuffix: true })}` : ""}
                            </p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}

                {/* Favourites */}
                {tab === "favourites" && (
                  <div>
                    <p className="mb-5 text-sm text-white/45">Pin the films that define your taste. They appear on your public profile.</p>
                    <div className="grid grid-cols-3 gap-x-3 gap-y-6 sm:grid-cols-4 lg:grid-cols-6">
                      {favorites.map((f) => (
                        <div key={f.movieId} className="group relative">
                          <PosterCard to={`/movie/${f.movieId}`} poster={posterSrc(f.posterUrl)} title={f.movieTitle}>
                            {f.movieYear && <p className="text-[12px] text-white/40">{f.movieYear}</p>}
                          </PosterCard>
                          <button
                            onClick={() => removeFavourite(f.movieId)}
                            aria-label={`Remove ${f.movieTitle} from favourites`}
                            className="absolute right-1.5 top-1.5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-black/70 text-white/80 opacity-0 backdrop-blur transition hover:text-red-300 group-hover:opacity-100 focus:opacity-100"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                      <button
                        onClick={() => setModal("addFav")}
                        className="flex aspect-[2/3] cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 text-white/50 transition hover:border-white/30 hover:text-white"
                      >
                        <Plus className="h-6 w-6" />
                        <span className="text-[13px] font-semibold">Add favourite</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Stats */}
                {tab === "stats" && <StatsPanel />}

                {/* Activity */}
                {tab === "activity" &&
                  (activity.length === 0 ? (
                    <EmptyState icon={Sparkles} title="No activity yet" text="Everything you watch, rate and save will be logged here." />
                  ) : (
                    <ol className="relative space-y-1 before:absolute before:bottom-3 before:left-[19px] before:top-3 before:w-px before:bg-white/[0.08]">
                      {activity
                        .filter((a) => a.type !== "MOVIE_UNFAVOURITED")
                        .map((a, i) => {
                          const t = ACTIVITY[a.type] || { verb: "Updated", icon: Sparkles, tone: "text-white/60 bg-white/10" };
                          const d = a.details || {};
                          const v = verdictOf(d.rating);
                          return (
                            <li key={a.SK || `${a.timestamp}-${i}`} className="relative flex items-center gap-4 rounded-2xl py-2.5 pl-0 pr-3">
                              <span className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ring-4 ring-[#060608] ${t.tone}`}>
                                <t.icon className="h-4 w-4" />
                              </span>
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-[14px] text-white/60">
                                  {t.verb}{" "}
                                  {d.movieId ? (
                                    <Link to={titlePath(d.movieId)} className="font-semibold text-white hover:text-rose-200">
                                      {d.title || "a film"}
                                    </Link>
                                  ) : (
                                    <span className="font-semibold text-white">{d.title || "a film"}</span>
                                  )}
                                  {v && <span className="ml-1.5 text-white/50">· {v.emoji} {v.label}</span>}
                                </p>
                                {a.timestamp && <p className="text-[12px] text-white/35">{formatDistanceToNow(new Date(a.timestamp), { addSuffix: true })}</p>}
                              </div>
                              {d.poster && <img src={posterSrc(d.poster, "w92")} alt="" className="h-12 w-8 shrink-0 rounded object-cover" />}
                            </li>
                          );
                        })}
                    </ol>
                  ))}
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {modal === "edit" && (
          <EditProfileModal
            user={user}
            onClose={() => setModal(null)}
            onSaved={() => {
              setModal(null);
              dispatch(fetchUserProfile());
            }}
          />
        )}
        {modal === "followers" && <PeopleModal title="Followers" people={followersList} onClose={() => setModal(null)} />}
        {modal === "following" && <PeopleModal title="Following" people={followingList} onClose={() => setModal(null)} />}
        {modal === "newList" && <NewListModal onClose={() => setModal(null)} onCreate={createList} />}
      </AnimatePresence>

      <FavouriteMovieModal
        isOpen={modal === "addFav"}
        onClose={() => setModal(null)}
        existingFavorites={favorites}
        suggestions={favouriteSuggestions}
      />
      <ShareModal
        isOpen={modal === "share"}
        onClose={() => setModal(null)}
        user={user}
        stats={{ films: stats?.totalWatched ?? watched.length, reviews: reviews.length, lists: otherLists.length }}
      />
    </div>
  );
};

export default Profile;
