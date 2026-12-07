import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  Clapperboard,
  Home,
  LogIn,
  LogOut,
  Menu,
  MessageCircle,
  Tv,
  User,
  Users,
  X,
} from "lucide-react";
import SearchBar from "./SearchBar";
import Logo from "../Brand/Logo";
import Avatar from "../UI/Avatar";
import { logout } from "../../store/authSlice";
import { clearSessionExpired } from "../../services/session";
import { useChat } from "../Chat/ChatProvider";

const Badge = ({ count, className = "" }) =>
  count > 0 ? (
    <span className={`flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-black ${className}`}>
      {count > 99 ? "99+" : count}
    </span>
  ) : null;

const LINKS = [
  { label: "Home", path: "/", icon: Home, end: true },
  { label: "Movies", path: "/movie", icon: Clapperboard },
  { label: "TV Shows", path: "/tv", icon: Tv },
  { label: "Social", path: "/social", icon: Users },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const { user, isAuthenticated } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { unread } = useChat();
  const onAuthPage = location.pathname === "/auth";
  const back = location.pathname === "/" ? "" : `redirect=${encodeURIComponent(location.pathname + location.search)}`;
  const loginHref = `/auth${back ? `?${back}` : ""}`;
  const signupHref = `/auth?mode=signup${back ? `&${back}` : ""}`;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menus on navigation
  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [location.pathname]);

  // Close account menu on outside click / Escape
  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  // Lock page scroll while the mobile menu is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const handleLogout = () => {
    clearSessionExpired();
    dispatch(logout());
    setMenuOpen(false);
    setMobileOpen(false);
    navigate("/");
  };

  // The auth page has its own minimal header
  if (onAuthPage) return null;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
          scrolled
            ? "border-b border-white/10 bg-black/75 shadow-[0_8px_30px_-12px_rgba(0,0,0,0.8)] backdrop-blur-xl"
            : "border-b border-transparent bg-gradient-to-b from-black/70 to-transparent"
        }`}
      >
        <nav className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <Link to="/" aria-label="philmyyshitt home" className="shrink-0 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500">
            <Logo size={34} />
          </Link>

          {/* Desktop links */}
          <ul className="ml-6 hidden items-center gap-1 md:flex">
            {LINKS.map((l) => (
              <li key={l.path}>
                <NavLink
                  to={l.path}
                  end={l.end}
                  className={({ isActive }) =>
                    `relative isolate block rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                      isActive ? "text-white" : "text-gray-400 hover:text-white"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <motion.span
                          layoutId="nav-pill"
                          className="absolute inset-0 -z-10 rounded-full bg-white/10 ring-1 ring-white/10"
                          transition={{ type: "spring", stiffness: 400, damping: 32 }}
                        />
                      )}
                      {l.label}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>

          {/* Right side */}
          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <SearchBar />

            {isAuthenticated && (
              <NavLink
                to="/messages"
                aria-label={unread ? `Messages, ${unread} unread` : "Messages"}
                className={({ isActive }) =>
                  `relative hidden h-10 w-10 items-center justify-center rounded-full transition md:flex ${
                    isActive ? "bg-white/10 text-white" : "text-gray-400 hover:bg-white/10 hover:text-white"
                  }`
                }
              >
                <MessageCircle className="h-5 w-5" />
                <Badge count={unread} className="absolute -right-0.5 -top-0.5" />
              </NavLink>
            )}

            {isAuthenticated ? (
              <div ref={menuRef} className="relative hidden md:block">
                <button
                  onClick={() => setMenuOpen((o) => !o)}
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  className="flex cursor-pointer items-center gap-1.5 rounded-full p-0.5 pr-2 transition hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                >
                  <Avatar user={user} />
                  <ChevronDown
                    className={`h-4 w-4 text-gray-400 transition-transform ${menuOpen ? "rotate-180" : ""}`}
                  />
                </button>

                <AnimatePresence>
                  {menuOpen && (
                    <motion.div
                      role="menu"
                      initial={{ opacity: 0, y: -6, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.97 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2 w-60 origin-top-right overflow-hidden rounded-2xl border border-white/10 bg-[#111114]/95 p-1.5 shadow-2xl backdrop-blur-xl"
                    >
                      <div className="flex items-center gap-3 px-3 py-3">
                        <Avatar user={user} size="h-10 w-10" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-white">
                            {user?.fullName || "Your account"}
                          </p>
                          {user?.username && (
                            <p className="truncate text-xs text-gray-500">@{user.username}</p>
                          )}
                        </div>
                      </div>
                      <div className="my-1 h-px bg-white/10" />
                      <Link
                        role="menuitem"
                        to="/profile"
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-gray-300 transition hover:bg-white/5 hover:text-white"
                      >
                        <User className="h-4 w-4" /> Your profile
                      </Link>
                      <button
                        role="menuitem"
                        onClick={handleLogout}
                        className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-gray-300 transition hover:bg-red-500/10 hover:text-red-400"
                      >
                        <LogOut className="h-4 w-4" /> Log out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              !onAuthPage && (
                <div className="hidden items-center gap-2 md:flex">
                  <Link
                    to={loginHref}
                    className="rounded-full px-4 py-2 text-sm font-semibold text-gray-300 transition hover:text-white"
                  >
                    Log in
                  </Link>
                  <Link
                    to={signupHref}
                    className="rounded-full bg-gradient-to-r from-red-600 to-rose-600 px-5 py-2.5 text-sm font-bold text-white shadow-[0_8px_24px_-10px_rgba(225,29,72,0.9)] transition hover:from-red-500 hover:to-rose-500"
                  >
                    Sign up free
                  </Link>
                </div>
              )
            )}

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/5 text-white transition hover:bg-white/10 md:hidden"
            >
              <Menu className="h-5 w-5" />
              {isAuthenticated && unread > 0 && <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-rose-500 ring-2 ring-black" />}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              key="overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm md:hidden"
            />
            <motion.aside
              key="panel"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 34 }}
              className="fixed inset-y-0 right-0 z-50 flex w-[85%] max-w-sm flex-col border-l border-white/10 bg-[#0b0b0e] md:hidden"
            >
              <div className="flex h-16 items-center justify-between px-5">
                <Logo size={30} />
                <button
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/5 text-white transition hover:bg-white/10"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {isAuthenticated && (
                <Link
                  to="/profile"
                  className="mx-4 mt-2 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-3"
                >
                  <Avatar user={user} size="h-11 w-11" />
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-white">
                      {user?.fullName || "Your account"}
                    </p>
                    <p className="truncate text-xs text-gray-500">View your profile</p>
                  </div>
                </Link>
              )}

              <nav className="mt-4 flex flex-col gap-1 px-3">
                {LINKS.map((l, i) => (
                  <motion.div
                    key={l.path}
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.06 * i + 0.1 }}
                  >
                    <NavLink
                      to={l.path}
                      end={l.end}
                      className={({ isActive }) =>
                        `flex items-center gap-4 rounded-2xl px-4 py-3.5 text-lg font-semibold transition ${
                          isActive
                            ? "bg-gradient-to-r from-red-600/20 to-transparent text-white"
                            : "text-gray-400 hover:bg-white/5 hover:text-white"
                        }`
                      }
                    >
                      <l.icon className="h-5 w-5" />
                      {l.label}
                    </NavLink>
                  </motion.div>
                ))}
                {isAuthenticated && (
                  <motion.div initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.06 * LINKS.length + 0.1 }}>
                    <NavLink
                      to="/messages"
                      className={({ isActive }) =>
                        `flex items-center gap-4 rounded-2xl px-4 py-3.5 text-lg font-semibold transition ${
                          isActive
                            ? "bg-gradient-to-r from-red-600/20 to-transparent text-white"
                            : "text-gray-400 hover:bg-white/5 hover:text-white"
                        }`
                      }
                    >
                      <MessageCircle className="h-5 w-5" />
                      Messages
                      <Badge count={unread} className="ml-auto ring-0" />
                    </NavLink>
                  </motion.div>
                )}
              </nav>

              <div className="mt-auto border-t border-white/10 p-4">
                {isAuthenticated ? (
                  <button
                    onClick={handleLogout}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-white/10 py-3 font-semibold text-gray-300 transition hover:border-red-500/40 hover:text-red-400"
                  >
                    <LogOut className="h-4 w-4" /> Log out
                  </button>
                ) : (
                  <div className="flex flex-col gap-2">
                    <Link
                      to={signupHref}
                      className="rounded-full bg-gradient-to-r from-red-600 to-rose-600 py-3 text-center font-bold text-white"
                    >
                      Sign up free
                    </Link>
                    <Link
                      to={loginHref}
                      className="flex items-center justify-center gap-2 rounded-full border border-white/10 py-3 font-semibold text-gray-300"
                    >
                      <LogIn className="h-4 w-4" /> Log in
                    </Link>
                  </div>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
