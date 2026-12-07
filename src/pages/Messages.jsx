import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import axios from "axios";
import { formatDistanceToNowStrict, isToday, isYesterday } from "date-fns";
import { ArrowLeft, Check, CheckCheck, Loader2, MessageCircle, PenSquare, Search, SendHorizonal } from "lucide-react";
import { toast } from "react-toastify";
import Avatar from "../components/UI/Avatar";
import Dialog from "../components/UI/Dialog";
import { useChat } from "../components/Chat/ChatProvider";
import { getConversations, getMessages, markConversationRead, sendMessage } from "../services/chatService";
import { searchUsers } from "../services/socialService";

const dayLabel = (d) =>
  isToday(d) ? "Today" : isYesterday(d) ? "Yesterday" : d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
const time = (d) => d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });

/* ------------------------------------------------------------------ */
/* New conversation                                                    */
/* ------------------------------------------------------------------ */

const NewMessageDialog = ({ open, onClose, onPick, myId }) => {
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) setQ("");
  }, [open]);

  useEffect(() => {
    const query = q.trim();
    if (query.length < 2) return setResults([]);
    let cancelled = false;
    setLoading(true);
    const t = setTimeout(() => {
      searchUsers(query)
        .then((r) => !cancelled && setResults((Array.isArray(r) ? r : []).filter((u) => (u.userId || u.id) !== myId)))
        .catch(() => !cancelled && setResults([]))
        .finally(() => !cancelled && setLoading(false));
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [q, myId]);

  return (
    <Dialog open={open} onClose={onClose} title="New message" subtitle="Find someone by name or username." width="max-w-md">
      <div className="p-5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search people…"
            aria-label="Search people"
            className="h-11 w-full rounded-xl border border-white/[0.08] bg-white/[0.03] pl-10 pr-4 text-[15px] text-white placeholder-white/25 focus:border-white/25 focus:outline-none focus:ring-4 focus:ring-rose-500/15"
          />
        </div>
        <ul className="mt-3 min-h-[120px]">
          {loading && <li className="flex justify-center py-6"><Loader2 className="h-5 w-5 animate-spin text-white/40" /></li>}
          {!loading && q.trim().length >= 2 && results.length === 0 && <li className="py-6 text-center text-sm text-white/45">No one found.</li>}
          {!loading &&
            results.map((u) => {
              const id = u.userId || u.id;
              return (
                <li key={id}>
                  <button onClick={() => onPick(id)} className="flex w-full cursor-pointer items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition hover:bg-white/[0.05]">
                    <Avatar user={{ ...u, userId: id }} size="h-10 w-10" />
                    <span className="min-w-0">
                      <span className="block truncate text-[14px] font-semibold">{u.fullName || u.username}</span>
                      <span className="block truncate text-[12px] text-white/40">@{u.username}</span>
                    </span>
                  </button>
                </li>
              );
            })}
        </ul>
      </div>
    </Dialog>
  );
};

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

const Messages = () => {
  const { userId: partnerId } = useParams();
  const navigate = useNavigate();
  const me = useSelector((s) => s.auth.user);
  const myId = me?.userId;
  const { subscribe, setActivePartner, refreshUnread, connected } = useChat();

  const [conversations, setConversations] = useState([]);
  const [convLoading, setConvLoading] = useState(true);
  const [messages, setMessages] = useState([]);
  const [msgLoading, setMsgLoading] = useState(false);
  const [hasOlder, setHasOlder] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [partner, setPartner] = useState(null);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [seenAt, setSeenAt] = useState(null);
  const [newOpen, setNewOpen] = useState(false);
  const [filter, setFilter] = useState("");
  const [showOffline, setShowOffline] = useState(false);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  // Only mention the connection if it stays down for a while (not on first connect)
  useEffect(() => {
    if (connected) return setShowOffline(false);
    const t = setTimeout(() => setShowOffline(true), 5000);
    return () => clearTimeout(t);
  }, [connected]);

  const loadConversations = useCallback(async () => {
    try {
      setConversations(await getConversations());
    } catch {
      /* keep last list */
    } finally {
      setConvLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = "Messages · philmyyshitt";
    loadConversations();
    return () => {
      document.title = "philmyyshitt · Your film diary";
    };
  }, [loadConversations]);

  const scrollToBottom = (smooth = false) =>
    requestAnimationFrame(() => {
      const el = scrollRef.current;
      if (el) el.scrollTo({ top: el.scrollHeight, behavior: smooth ? "smooth" : "auto" });
    });

  // Open a conversation
  useEffect(() => {
    setActivePartner(partnerId);
    setMessages([]);
    setSeenAt(null);
    setDraft("");
    if (!partnerId) return () => setActivePartner(null);

    let cancelled = false;
    setMsgLoading(true);
    const fromList = conversations.find((c) => c.partnerId === partnerId);
    setPartner(fromList ? { userId: partnerId, fullName: fromList.partnerName, profilePic: fromList.partnerPic } : null);

    (async () => {
      try {
        const [msgs] = await Promise.all([
          getMessages(partnerId),
          // Profile details for the header (may be private — fall back to conversation data)
          axios
            .get(`/user/profile/${partnerId}`)
            .then((r) => !cancelled && setPartner({ userId: partnerId, ...r.data }))
            .catch(() => {}),
        ]);
        if (cancelled) return;
        const ordered = [...msgs].reverse();
        setMessages(ordered);
        setHasOlder(msgs.length >= 50);
        const lastMine = [...ordered].reverse().find((m) => m.senderId === myId);
        if (lastMine?.read) setSeenAt(lastMine.readAt || lastMine.createdAt);
        scrollToBottom();
        await markConversationRead(partnerId);
        setConversations((cs) => cs.map((c) => (c.partnerId === partnerId ? { ...c, unreadCount: 0 } : c)));
        refreshUnread();
      } catch {
        if (!cancelled) toast.error("Couldn't load this conversation");
      } finally {
        if (!cancelled) setMsgLoading(false);
      }
    })();
    setTimeout(() => inputRef.current?.focus(), 50);
    return () => {
      cancelled = true;
      setActivePartner(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [partnerId, myId]);

  // Live events
  useEffect(() => {
    const offReceive = subscribe("receive_message", (msg) => {
      if (msg.senderId === partnerId) {
        setMessages((m) => (m.some((x) => x.SK === msg.SK) ? m : [...m, msg]));
        scrollToBottom(true);
        markConversationRead(partnerId).then(refreshUnread).catch(() => {});
      }
      loadConversations();
    });
    const offRead = subscribe("messages_read", ({ by, at }) => {
      if (by === partnerId) setSeenAt(at);
    });
    return () => {
      offReceive();
      offRead();
    };
  }, [subscribe, partnerId, loadConversations, refreshUnread]);

  const loadOlder = async () => {
    if (!messages.length || loadingOlder) return;
    setLoadingOlder(true);
    const el = scrollRef.current;
    const prevHeight = el?.scrollHeight || 0;
    try {
      const older = await getMessages(partnerId, { before: messages[0].createdAt });
      setMessages((m) => [...[...older].reverse(), ...m]);
      setHasOlder(older.length >= 50);
      requestAnimationFrame(() => {
        if (el) el.scrollTop = el.scrollHeight - prevHeight;
      });
    } finally {
      setLoadingOlder(false);
    }
  };

  const send = async (e) => {
    e?.preventDefault();
    const text = draft.trim();
    if (!text || sending || !partnerId) return;
    if (text.length > 2000) return toast.error("Messages can be up to 2000 characters");
    const temp = { SK: `temp-${Date.now()}`, senderId: myId, receiverId: partnerId, text, createdAt: new Date().toISOString(), pending: true };
    setMessages((m) => [...m, temp]);
    setDraft("");
    setSeenAt(null);
    scrollToBottom(true);
    setSending(true);
    try {
      const saved = await sendMessage(partnerId, text);
      setMessages((m) => m.map((x) => (x.SK === temp.SK ? saved : x)));
      loadConversations();
    } catch (err) {
      setMessages((m) => m.filter((x) => x.SK !== temp.SK));
      setDraft(text);
      toast.error(err.response?.data?.error || "Message not sent");
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  };

  // Group messages by day
  const groups = useMemo(() => {
    const out = [];
    for (const m of messages) {
      const d = new Date(m.createdAt);
      const label = dayLabel(d);
      const last = out[out.length - 1];
      if (last?.label === label) last.items.push(m);
      else out.push({ label, items: [m] });
    }
    return out;
  }, [messages]);

  const lastMineSK = useMemo(() => [...messages].reverse().find((m) => m.senderId === myId)?.SK, [messages, myId]);
  const shownConversations = conversations.filter((c) => !filter.trim() || (c.partnerName || "").toLowerCase().includes(filter.trim().toLowerCase()));
  const partnerName = partner?.fullName || partner?.username || "Conversation";

  return (
    <div className="min-h-screen bg-[#060608] pt-16 font-inter text-white antialiased">
      <div className="mx-auto flex h-[calc(100svh-4rem)] max-w-6xl sm:px-6 sm:py-6">
        <div className="flex min-h-0 w-full overflow-hidden border-white/[0.08] bg-white/[0.015] sm:rounded-3xl sm:border">
          {/* Conversations */}
          <aside className={`${partnerId ? "hidden md:flex" : "flex"} w-full flex-col border-white/[0.06] md:w-80 md:border-r`}>
            <div className="flex items-center justify-between gap-3 px-5 pb-3 pt-5">
              <h1 className="font-jakarta text-2xl font-bold tracking-[-0.02em]">Messages</h1>
              <button onClick={() => setNewOpen(true)} aria-label="New message" className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/[0.06] ring-1 ring-inset ring-white/10 transition hover:bg-white/[0.12]">
                <PenSquare className="h-4 w-4" />
              </button>
            </div>
            <div className="px-4 pb-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
                <input
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  placeholder="Search conversations"
                  aria-label="Search conversations"
                  className="h-10 w-full rounded-xl bg-white/[0.04] pl-10 pr-3 text-[14px] text-white placeholder-white/30 ring-1 ring-inset ring-white/[0.06] focus:outline-none focus:ring-white/20"
                />
              </div>
            </div>
            <ul className="min-h-0 flex-1 overflow-y-auto px-2 pb-3">
              {convLoading &&
                Array.from({ length: 5 }, (_, i) => (
                  <li key={i} className="flex items-center gap-3 px-3 py-3">
                    <div className="h-11 w-11 animate-pulse rounded-full bg-white/[0.06]" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 w-2/3 animate-pulse rounded bg-white/[0.06]" />
                      <div className="h-3 w-1/2 animate-pulse rounded bg-white/[0.06]" />
                    </div>
                  </li>
                ))}
              {!convLoading && conversations.length === 0 && (
                <li className="px-6 py-16 text-center">
                  <MessageCircle className="mx-auto h-8 w-8 text-white/20" />
                  <p className="mt-3 font-semibold">No conversations yet</p>
                  <p className="mt-1 text-sm text-white/45">Start one with a friend and talk films.</p>
                  <button onClick={() => setNewOpen(true)} className="mt-5 cursor-pointer rounded-full bg-white px-5 py-2 text-sm font-semibold text-black hover:bg-white/90">
                    New message
                  </button>
                </li>
              )}
              {shownConversations.map((c) => {
                const active = c.partnerId === partnerId;
                const unread = c.unreadCount > 0 && !active;
                return (
                  <li key={c.partnerId}>
                    <Link
                      to={`/messages/${c.partnerId}`}
                      className={`flex items-center gap-3 rounded-2xl px-3 py-3 transition ${active ? "bg-white/[0.07]" : "hover:bg-white/[0.04]"}`}
                    >
                      <Avatar user={{ userId: c.partnerId, fullName: c.partnerName, profilePic: c.partnerPic }} size="h-11 w-11" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <p className={`truncate text-[14px] ${unread ? "font-bold text-white" : "font-semibold text-white/90"}`}>{c.partnerName}</p>
                          {c.updatedAt && <span className="shrink-0 text-[11px] text-white/35">{formatDistanceToNowStrict(new Date(c.updatedAt))}</span>}
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <p className={`truncate text-[13px] ${unread ? "text-white" : "text-white/45"}`}>
                            {c.lastSenderId === myId && <span className="text-white/35">You: </span>}
                            {c.lastMessage}
                          </p>
                          {unread && <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-rose-500 px-1.5 text-[11px] font-bold">{c.unreadCount}</span>}
                        </div>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </aside>

          {/* Thread */}
          <section className={`${partnerId ? "flex" : "hidden md:flex"} min-w-0 flex-1 flex-col`}>
            {!partnerId ? (
              <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/[0.05]">
                  <MessageCircle className="h-7 w-7 text-white/50" />
                </div>
                <p className="mt-5 font-jakarta text-lg font-semibold">Your messages</p>
                <p className="mt-1 max-w-xs text-sm text-white/45">Send a film recommendation, plan a movie night, or argue about the climax.</p>
                <button onClick={() => setNewOpen(true)} className="mt-6 cursor-pointer rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black hover:bg-white/90">
                  New message
                </button>
              </div>
            ) : (
              <>
                <header className="flex items-center gap-3 border-b border-white/[0.06] px-4 py-3 sm:px-5">
                  <button onClick={() => navigate("/messages")} aria-label="Back to conversations" className="-ml-1 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-white/60 hover:bg-white/10 hover:text-white md:hidden">
                    <ArrowLeft className="h-5 w-5" />
                  </button>
                  <Link to={`/profile/${partnerId}`} className="flex min-w-0 items-center gap-3">
                    <Avatar user={partner || { userId: partnerId }} size="h-10 w-10" />
                    <span className="min-w-0">
                      <span className="block truncate font-semibold hover:text-rose-200">{partnerName}</span>
                      <span className="block truncate text-[12px] text-white/40">{partner?.username ? `@${partner.username}` : "View profile"}</span>
                    </span>
                  </Link>
                  {showOffline && <span className="ml-auto text-[11px] text-white/35">Offline · reconnecting…</span>}
                </header>

                <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6">
                  {hasOlder && (
                    <div className="mb-4 flex justify-center">
                      <button onClick={loadOlder} disabled={loadingOlder} className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-white/[0.05] px-4 py-1.5 text-[12px] font-semibold text-white/60 ring-1 ring-inset ring-white/10 hover:text-white">
                        {loadingOlder && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Load older messages
                      </button>
                    </div>
                  )}
                  {msgLoading ? (
                    <div className="flex h-full items-center justify-center">
                      <Loader2 className="h-6 w-6 animate-spin text-white/30" />
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center text-center">
                      <Avatar user={partner || { userId: partnerId }} size="h-16 w-16" textSize="text-2xl" />
                      <p className="mt-4 font-jakarta font-semibold">{partnerName}</p>
                      <p className="mt-1 text-sm text-white/45">Say hi 👋 Recommend them something good.</p>
                    </div>
                  ) : (
                    groups.map((g) => (
                      <div key={g.label}>
                        <div className="my-4 flex items-center justify-center">
                          <span className="rounded-full bg-white/[0.05] px-3 py-1 text-[11px] font-semibold text-white/45">{g.label}</span>
                        </div>
                        <div className="space-y-1.5">
                          {g.items.map((m) => {
                            const mine = m.senderId === myId;
                            const d = new Date(m.createdAt);
                            return (
                              <div key={m.SK} className={`flex flex-col ${mine ? "items-end" : "items-start"}`}>
                                <div
                                  className={`max-w-[80%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 text-[15px] leading-snug sm:max-w-[65%] ${
                                    mine
                                      ? `rounded-br-md bg-gradient-to-b from-rose-500 to-red-600 text-white ${m.pending ? "opacity-60" : ""}`
                                      : "rounded-bl-md bg-white/[0.07] text-white/90"
                                  }`}
                                  title={d.toLocaleString("en-IN")}
                                >
                                  {m.text}
                                </div>
                                {m.SK === lastMineSK && (
                                  <span className="mt-1 flex items-center gap-1 text-[11px] text-white/35">
                                    {m.pending ? (
                                      "Sending…"
                                    ) : seenAt || m.read ? (
                                      <>
                                        <CheckCheck className="h-3.5 w-3.5 text-sky-300" /> Seen
                                      </>
                                    ) : (
                                      <>
                                        <Check className="h-3.5 w-3.5" /> Sent {time(d)}
                                      </>
                                    )}
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <form onSubmit={send} className="border-t border-white/[0.06] p-3 sm:p-4">
                  <div className="flex items-end gap-2 rounded-2xl bg-white/[0.04] p-1.5 ring-1 ring-inset ring-white/[0.08] focus-within:ring-white/20">
                    <textarea
                      ref={inputRef}
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          send();
                        }
                      }}
                      rows={1}
                      maxLength={2000}
                      placeholder={`Message ${partner?.fullName?.split(" ")[0] || ""}…`}
                      aria-label="Message"
                      className="max-h-36 min-h-[40px] flex-1 resize-none bg-transparent px-3 py-2.5 text-[15px] text-white placeholder-white/30 focus:outline-none"
                      style={{ height: "auto" }}
                      onInput={(e) => {
                        e.currentTarget.style.height = "auto";
                        e.currentTarget.style.height = `${Math.min(e.currentTarget.scrollHeight, 144)}px`;
                      }}
                    />
                    <button
                      type="submit"
                      disabled={!draft.trim() || sending}
                      aria-label="Send"
                      className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-white text-black transition hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <SendHorizonal className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="mt-1.5 px-2 text-[11px] text-white/25">Enter to send · Shift + Enter for a new line</p>
                </form>
              </>
            )}
          </section>
        </div>
      </div>

      <NewMessageDialog
        open={newOpen}
        onClose={() => setNewOpen(false)}
        myId={myId}
        onPick={(id) => {
          setNewOpen(false);
          navigate(`/messages/${id}`);
        }}
      />
    </div>
  );
};

export default Messages;
