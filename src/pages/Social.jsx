import React, { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { MessageCircle, Sparkles, Star, Users } from "lucide-react";
import UserSearch, { FollowButton } from "../components/Social/UserSearch";
import ActivityFeed from "../components/Social/ActivityFeed";
import Avatar from "../components/UI/Avatar";
import { getFollowing } from "../store/socialSlice";

const FollowingList = () => {
  const following = useSelector((s) => s.social.following);
  const list = Array.isArray(following) ? following.filter((f) => f.username || f.fullName) : [];

  return (
    <section className="rounded-3xl border border-white/10 bg-white/[0.02] p-5">
      <div className="flex items-baseline justify-between">
        <h2 className="font-cinzel text-lg font-bold">Following</h2>
        <span className="text-xs font-semibold text-gray-500">{list.length}</span>
      </div>
      {list.length ? (
        <ul className="-mx-2 mt-3 max-h-96 space-y-1 overflow-y-auto">
          {list.map((u) => (
            <li key={u.userId}>
              <Link
                to={`/profile/${u.userId}`}
                className="flex items-center gap-3 rounded-2xl px-2 py-2 transition hover:bg-white/5"
              >
                <Avatar user={u} size="h-9 w-9" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-white">{u.fullName || u.username}</p>
                  <p className="truncate text-xs text-gray-500">@{u.username}</p>
                </div>
                <FollowButton userId={u.userId} />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-gray-500">You're not following anyone yet.</p>
      )}
    </section>
  );
};

const SignedOut = () => (
  <div className="mx-auto flex max-w-2xl flex-col items-center py-16 text-center">
    <div className="mb-8 flex -space-x-3">
      {[
        { n: "A", c: "from-sky-500 to-indigo-500" },
        { n: "K", c: "from-amber-500 to-orange-600" },
        { n: "M", c: "from-fuchsia-500 to-rose-500" },
        { n: "R", c: "from-emerald-500 to-teal-500" },
      ].map((a) => (
        <span
          key={a.n}
          className={`flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br ${a.c} text-lg font-bold ring-4 ring-[#050505]`}
        >
          {a.n}
        </span>
      ))}
    </div>
    <h1 className="font-cinzel text-3xl font-bold sm:text-5xl">
      Films are better{" "}
      <span className="bg-gradient-to-r from-red-500 via-rose-500 to-orange-400 bg-clip-text text-transparent">
        with friends.
      </span>
    </h1>
    <p className="mt-4 max-w-lg text-gray-400">
      Follow people whose taste you trust, see what they're watching and rating, and swap
      recommendations.
    </p>
    <div className="mt-8 grid w-full max-w-lg gap-3 text-left sm:grid-cols-3">
      {[
        { icon: Users, t: "Follow friends" },
        { icon: Star, t: "See their verdicts" },
        { icon: MessageCircle, t: "Talk films" },
      ].map((f) => (
        <div key={f.t} className="flex items-center gap-2.5 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-gray-300">
          <f.icon className="h-4 w-4 text-red-400" /> {f.t}
        </div>
      ))}
    </div>
    <div className="mt-8 flex flex-col gap-3 sm:flex-row">
      <Link
        to="/auth?mode=signup&redirect=%2Fsocial"
        className="rounded-full bg-gradient-to-r from-red-600 to-rose-600 px-8 py-3.5 font-bold text-white shadow-[0_10px_40px_-10px_rgba(220,38,38,0.8)] hover:from-red-500 hover:to-rose-500"
      >
        Sign up free
      </Link>
      <Link to="/auth?redirect=%2Fsocial" className="rounded-full border border-white/15 px-8 py-3.5 font-semibold text-white hover:bg-white/5">
        Log in
      </Link>
    </div>
  </div>
);

const Social = () => {
  const dispatch = useDispatch();
  const { user, isAuthenticated } = useSelector((s) => s.auth);
  const searchRef = useRef(null);
  const userId = user?.userId || user?.id;

  useEffect(() => {
    if (userId) dispatch(getFollowing(userId));
  }, [dispatch, userId]);

  const focusSearch = () => {
    searchRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => searchRef.current?.focus(), 300);
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#050505] pb-24 pt-24 text-white">
      <div className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[900px] -translate-x-1/2 rounded-full bg-red-700/10 blur-[120px]" />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {!isAuthenticated ? (
          <SignedOut />
        ) : (
          <>
            <header className="mb-8">
              <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.25em] text-red-400">
                <span className="h-px w-6 bg-gradient-to-r from-transparent to-red-500" />
                Social
              </div>
              <h1 className="mt-4 font-cinzel text-3xl font-bold sm:text-5xl">
                Your{" "}
                <span className="bg-gradient-to-r from-red-500 via-rose-500 to-orange-400 bg-clip-text text-transparent">
                  circle
                </span>
              </h1>
              <p className="mt-3 max-w-2xl text-sm text-gray-400 sm:text-base">
                What the people you follow are watching, rating and reviewing, day by day.
              </p>
            </header>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
              <div className="order-2 lg:order-1">
                <ActivityFeed onFindPeople={focusSearch} />
              </div>
              <aside className="order-1 space-y-6 lg:order-2 lg:sticky lg:top-24 lg:self-start">
                <UserSearch ref={searchRef} />
                <div className="hidden lg:block">
                  <FollowingList />
                </div>
                <div className="hidden items-start gap-3 rounded-3xl border border-white/10 bg-gradient-to-br from-red-950/40 to-transparent p-5 lg:flex">
                  <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
                  <p className="text-sm text-gray-400">
                    Your own ratings and reviews show up in your followers' feeds too.{" "}
                    <Link to="/movie" className="font-semibold text-white hover:text-red-400">
                      Find something to watch
                    </Link>
                  </p>
                </div>
              </aside>
              <div className="order-3 lg:hidden">
                <FollowingList />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Social;
