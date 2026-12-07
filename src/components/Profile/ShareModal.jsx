import React, { useMemo, useState } from "react";
import { Check, Copy, Link2, Mail, Share } from "lucide-react";
import { toast } from "react-toastify";
import Dialog from "../UI/Dialog";
import Avatar from "../UI/Avatar";

// Share "vibes": a card style + the message that goes with the link
const VIBES = [
  { id: "filmi", label: "Filmi", emoji: "🎬", card: "from-rose-500 via-red-600 to-orange-500", message: "Picture abhi baaki hai! Here's everything I've been watching on philmyyshitt 🎬" },
  { id: "critic", label: "Critic", emoji: "🧐", card: "from-indigo-500 via-violet-600 to-fuchsia-600", message: "Honest verdicts on every film I watch. Follow my diary on philmyyshitt 🧐" },
  { id: "binge", label: "Binge", emoji: "🍿", card: "from-amber-400 via-orange-500 to-red-600", message: "My watchlist is longer than a Karan Johar wedding. See it on philmyyshitt 🍿" },
  { id: "classic", label: "Classic", emoji: "📼", card: "from-emerald-500 via-teal-600 to-cyan-700", message: "90s kid, Bollywood heart. My film diary lives on philmyyshitt 📼" },
  { id: "late", label: "Late night", emoji: "🌙", card: "from-slate-700 via-sky-800 to-indigo-900", message: "One more episode, they said. Here's my film & TV diary on philmyyshitt 🌙" },
];

const WhatsAppIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
    <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.23 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.18-1.41-.08-.13-.28-.2-.57-.35M12.05 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88a9.88 9.88 0 0 1 9.88 9.89c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.69 1.45h.01c6.55 0 11.89-5.33 11.89-11.89a11.82 11.82 0 0 0-3.49-8.41" />
  </svg>
);
const XIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
    <path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.65l-5.21-6.82-5.96 6.82H1.68l7.73-8.84L1.25 2.25h6.83l4.71 6.23zm-1.16 17.52h1.83L7.08 4.13H5.12z" />
  </svg>
);
const TelegramIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
    <path d="M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z" />
  </svg>
);

/** Share your profile: preview card, vibe picker, copy link and share targets. */
const ShareModal = ({ isOpen, onClose, user, stats }) => {
  const [vibeId, setVibeId] = useState("filmi");
  const [copied, setCopied] = useState(false);
  const vibe = VIBES.find((v) => v.id === vibeId) || VIBES[0];

  const profileUrl = useMemo(
    () => `${window.location.origin}/${encodeURIComponent(user?.username || user?.userId || "")}`,
    [user?.username, user?.userId],
  );
  const shareText = `${vibe.message}\n${profileUrl}`;
  const canNativeShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profileUrl);
    } catch {
      // Fallback for browsers without clipboard permission
      const ta = document.createElement("textarea");
      ta.value = profileUrl;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    toast.success("Profile link copied");
    setTimeout(() => setCopied(false), 2000);
  };

  const open = (url) => window.open(url, "_blank", "noopener,noreferrer");
  const targets = [
    { label: "WhatsApp", icon: WhatsAppIcon, cls: "hover:bg-[#25D366]/15 hover:text-[#4ade80]", onClick: () => open(`https://wa.me/?text=${encodeURIComponent(shareText)}`) },
    { label: "X", icon: XIcon, cls: "hover:bg-white/10", onClick: () => open(`https://x.com/intent/tweet?text=${encodeURIComponent(vibe.message)}&url=${encodeURIComponent(profileUrl)}`) },
    { label: "Telegram", icon: TelegramIcon, cls: "hover:bg-sky-400/15 hover:text-sky-300", onClick: () => open(`https://t.me/share/url?url=${encodeURIComponent(profileUrl)}&text=${encodeURIComponent(vibe.message)}`) },
    {
      label: "Email",
      icon: Mail,
      cls: "hover:bg-white/10",
      onClick: () => {
        window.location.href = `mailto:?subject=${encodeURIComponent(`${user?.fullName || user?.username}'s film diary on philmyyshitt`)}&body=${encodeURIComponent(shareText)}`;
      },
    },
  ];
  if (canNativeShare) {
    targets.push({
      label: "More",
      icon: Share,
      cls: "hover:bg-white/10",
      onClick: () => navigator.share({ title: "My philmyyshitt profile", text: vibe.message, url: profileUrl }).catch(() => {}),
    });
  }

  return (
    <Dialog open={isOpen} onClose={onClose} title="Share your profile" subtitle="Invite friends to follow your film diary." width="max-w-md">
      <div className="space-y-6 p-6">
        {/* Preview card */}
        <div className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${vibe.card} p-5 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.9)] transition-colors duration-500`}>
          <div aria-hidden className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/15 blur-2xl" />
          <div aria-hidden className="pointer-events-none absolute -bottom-16 -left-10 h-40 w-40 rounded-full bg-black/20 blur-2xl" />
          <div className="relative">
            <div className="flex items-center gap-3">
              <Avatar user={user} size="h-12 w-12" textSize="text-lg" className="!ring-2 !ring-white/40" />
              <div className="min-w-0">
                <p className="truncate font-jakarta text-[17px] font-bold">{user?.fullName || user?.username}</p>
                <p className="truncate text-[13px] text-white/75">@{user?.username}</p>
              </div>
              <span className="ml-auto text-3xl drop-shadow" aria-hidden>
                {vibe.emoji}
              </span>
            </div>
            <p className="mt-4 text-[15px] font-medium leading-snug text-white/95">{vibe.message}</p>
            {stats && (
              <div className="mt-4 flex gap-4 text-[12px] text-white/80">
                <span>
                  <b className="font-jakarta text-[15px] text-white">{stats.films ?? 0}</b> films
                </span>
                <span>
                  <b className="font-jakarta text-[15px] text-white">{stats.reviews ?? 0}</b> reviews
                </span>
                <span>
                  <b className="font-jakarta text-[15px] text-white">{stats.lists ?? 0}</b> lists
                </span>
              </div>
            )}
            <p className="mt-4 font-brand text-[15px] font-bold tracking-[-0.045em] text-white/90">philmyyshitt<span className="text-rose-500">.</span></p>
          </div>
        </div>

        {/* Vibe picker */}
        <div>
          <p className="mb-2.5 text-[13px] font-medium text-white/70">Pick a vibe</p>
          <div className="flex flex-wrap gap-2">
            {VIBES.map((v) => {
              const active = v.id === vibeId;
              return (
                <button
                  key={v.id}
                  onClick={() => setVibeId(v.id)}
                  aria-pressed={active}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition ${
                    active ? "bg-white text-black" : "bg-white/[0.05] text-white/65 ring-1 ring-inset ring-white/[0.08] hover:text-white"
                  }`}
                >
                  <span aria-hidden>{v.emoji}</span> {v.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Link */}
        <div>
          <p className="mb-2.5 text-[13px] font-medium text-white/70">Profile link</p>
          <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] p-1.5 pl-3.5">
            <Link2 className="h-4 w-4 shrink-0 text-white/35" />
            <input
              readOnly
              value={profileUrl}
              onFocus={(e) => e.target.select()}
              aria-label="Profile link"
              className="min-w-0 flex-1 bg-transparent text-[14px] text-white/80 focus:outline-none"
            />
            <button
              onClick={copy}
              className={`inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-3.5 text-[13px] font-semibold transition ${
                copied ? "bg-emerald-400/20 text-emerald-200" : "bg-white text-black hover:bg-white/90"
              }`}
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        </div>

        {/* Targets */}
        <div>
          <p className="mb-2.5 text-[13px] font-medium text-white/70">Share to</p>
          <div className={`grid gap-2 ${targets.length > 4 ? "grid-cols-5" : "grid-cols-4"}`}>
            {targets.map((t) => (
              <button
                key={t.label}
                onClick={t.onClick}
                className={`flex cursor-pointer flex-col items-center gap-2 rounded-2xl bg-white/[0.03] px-2 py-3.5 text-white/80 ring-1 ring-inset ring-white/[0.08] transition ${t.cls}`}
              >
                <t.icon className="h-5 w-5" />
                <span className="text-[12px] font-medium">{t.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </Dialog>
  );
};

export default ShareModal;
