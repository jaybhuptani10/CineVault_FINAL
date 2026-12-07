import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { io } from "socket.io-client";
import { toast } from "react-toastify";
import { getUnreadTotal } from "../../services/chatService";

const ChatContext = createContext({
  connected: false,
  unread: 0,
  refreshUnread: () => {},
  subscribe: () => () => {},
  setActivePartner: () => {},
});

// eslint-disable-next-line react-refresh/only-export-components
export const useChat = () => useContext(ChatContext);

/**
 * Keeps one live socket per logged-in session, tracks the unread badge,
 * and lets pages subscribe to chat events.
 */
export const ChatProvider = ({ children }) => {
  const { isAuthenticated, user } = useSelector((s) => s.auth);
  const userId = user?.userId;
  const navigate = useNavigate();
  const location = useLocation();
  const [connected, setConnected] = useState(false);
  const [unread, setUnread] = useState(0);
  const listeners = useRef(new Map()); // event -> Set(handler)
  const activePartner = useRef(null);
  const onMessagesPage = useRef(false);

  useEffect(() => {
    onMessagesPage.current = location.pathname.startsWith("/messages");
  }, [location.pathname]);

  const emitLocal = (event, payload) => listeners.current.get(event)?.forEach((fn) => fn(payload));

  const refreshUnread = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const { total } = await getUnreadTotal();
      setUnread(total || 0);
    } catch {
      /* ignore — badge is best effort */
    }
  }, [isAuthenticated]);

  // Connect / disconnect with the session
  useEffect(() => {
    if (!isAuthenticated || !userId) {
      setUnread(0);
      return;
    }
    const token = localStorage.getItem("token");
    if (!token) return;
    refreshUnread();

    const socket = io(axios.defaults.baseURL, {
      auth: { token: token.replace(/^Bearer\s+/i, "") },
      transports: ["websocket", "polling"],
      reconnectionDelayMax: 10000,
    });
    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));

    socket.on("receive_message", (message) => {
      const fromActive = activePartner.current && message.senderId === activePartner.current;
      if (!fromActive) {
        setUnread((n) => n + 1);
        if (!onMessagesPage.current) {
          toast.info("💬 New message", {
            toastId: `msg-${message.senderId}`,
            onClick: () => navigate(`/messages/${message.senderId}`),
          });
        }
      }
      emitLocal("receive_message", message);
    });
    socket.on("message_sent", (message) => emitLocal("message_sent", message));
    socket.on("messages_read", (payload) => emitLocal("messages_read", payload));

    return () => {
      socket.disconnect();
      setConnected(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, userId]);

  const subscribe = useCallback((event, handler) => {
    if (!listeners.current.has(event)) listeners.current.set(event, new Set());
    listeners.current.get(event).add(handler);
    return () => listeners.current.get(event)?.delete(handler);
  }, []);

  const setActivePartner = useCallback((partnerId) => {
    activePartner.current = partnerId || null;
  }, []);

  const value = useMemo(
    () => ({ connected, unread, refreshUnread, subscribe, setActivePartner }),
    [connected, unread, refreshUnread, subscribe, setActivePartner],
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};

export default ChatProvider;
