import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { SESSION_EXPIRED_EVENT } from "../../services/session";

/** Sends the user to the login page (and back afterwards) when their session ends. */
const SessionWatcher = () => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    let last = 0;
    const onExpired = (e) => {
      if (Date.now() - last < 3000) return; // many requests can fail at once
      last = Date.now();
      const expired = e.detail?.reason === "TOKEN_EXPIRED";
      toast.info(expired ? "Your session expired. Please log in again." : "Please log in again.", {
        toastId: "session-expired",
      });
      if (location.pathname !== "/auth") {
        const back = `${location.pathname}${location.search}`;
        navigate(`/auth?expired=1&redirect=${encodeURIComponent(back)}`, { replace: true });
      }
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
  }, [navigate, location.pathname, location.search]);

  return null;
};

export default SessionWatcher;
