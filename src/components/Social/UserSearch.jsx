import React, { forwardRef, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { Loader2, Search, UserCheck, UserPlus, X } from "lucide-react";
import { toast } from "react-toastify";
import {
  clearSearchResults,
  followUser,
  getFeed,
  getFollowing,
  searchUsers,
  unfollowUser,
} from "../../store/socialSlice";
import Avatar from "../UI/Avatar";

/** Follow / Following toggle that refreshes the following list and feed. */
export const FollowButton = ({ userId, size = "sm" }) => {
  const dispatch = useDispatch();
  const me = useSelector((s) => s.auth.user);
  const following = useSelector((s) => s.social.following);
  const [busy, setBusy] = useState(false);
  const [hover, setHover] = useState(false);
  const isFollowing = Array.isArray(following) && following.some((f) => f.userId === userId);

  const toggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setBusy(true);
    try {
      if (isFollowing) {
        await dispatch(unfollowUser(userId)).unwrap();
      } else {
        await dispatch(followUser(userId)).unwrap();
        toast.success("Following!");
      }
      const myId = me?.userId || me?.id;
      if (myId) dispatch(getFollowing(myId));
      dispatch(getFeed());
    } catch {
      toast.error(isFollowing ? "Couldn't unfollow" : "Couldn't follow");
    } finally {
      setBusy(false);
    }
  };

  const pad = size === "sm" ? "px-3.5 py-1.5 text-xs" : "px-5 py-2 text-sm";
  return (
    <button
      onClick={toggle}
      disabled={busy}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full font-bold transition disabled:opacity-60 ${pad} ${
        isFollowing
          ? hover
            ? "border border-red-500/40 bg-red-500/10 text-red-300"
            : "border border-white/15 text-gray-300"
          : "bg-white text-black hover:bg-gray-200"
      }`}
    >
      {busy ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : isFollowing ? (
        <UserCheck className="h-3.5 w-3.5" />
      ) : (
        <UserPlus className="h-3.5 w-3.5" />
      )}
      {isFollowing ? (hover ? "Unfollow" : "Following") : "Follow"}
    </button>
  );
};

const UserSearch = forwardRef((_, inputRef) => {
  const dispatch = useDispatch();
  const me = useSelector((s) => s.auth.user);
  const { searchResults, searchLoading } = useSelector((s) => s.social);
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query.trim()), 300);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    if (debounced.length >= 2) dispatch(searchUsers(debounced));
    else dispatch(clearSearchResults());
  }, [debounced, dispatch]);

  const myId = me?.userId || me?.id;
  const results = (Array.isArray(searchResults) ? searchResults : []).filter(
    (u) => (u.userId || u.id) !== myId,
  );

  return (
    <section className="rounded-3xl border border-white/10 bg-white/[0.02] p-5">
      <h2 className="font-cinzel text-lg font-bold">Find people</h2>
      <p className="mt-1 text-xs text-gray-500">Search by name or username.</p>

      <div className="relative mt-4">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
        <input
          ref={inputRef}
          type="text"
          inputMode="search"
          enterKeyHint="search"
          aria-label="Search people"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g. ananya"
          className="w-full rounded-full border border-white/10 bg-black/40 py-2.5 pl-10 pr-10 text-sm text-white placeholder-gray-600 transition focus:border-red-500/50 focus:outline-none focus:ring-4 focus:ring-red-500/10"
        />
        {query && (
          <button
            onClick={() => setQuery("")}
            aria-label="Clear search"
            className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-gray-500 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="mt-3">
        {searchLoading ? (
          <div className="flex justify-center py-6">
            <Loader2 className="h-5 w-5 animate-spin text-red-400" />
          </div>
        ) : results.length ? (
          <ul className="-mx-2 max-h-80 space-y-1 overflow-y-auto">
            {results.map((u) => {
              const id = u.userId || u.id;
              return (
                <li key={id}>
                  <Link
                    to={`/profile/${id}`}
                    className="flex items-center gap-3 rounded-2xl px-2 py-2 transition hover:bg-white/5"
                  >
                    <Avatar user={{ ...u, userId: id }} size="h-10 w-10" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-white">{u.fullName || u.username}</p>
                      <p className="truncate text-xs text-gray-500">@{u.username}</p>
                    </div>
                    <FollowButton userId={id} />
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : debounced.length >= 2 ? (
          <p className="py-6 text-center text-sm text-gray-500">No one found for “{debounced}”.</p>
        ) : null}
      </div>
    </section>
  );
});

UserSearch.displayName = "UserSearch";

export default UserSearch;
