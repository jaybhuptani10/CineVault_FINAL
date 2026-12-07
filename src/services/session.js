// Detects an expired / invalid login and signs the user out everywhere.
import store from "../store/store";
import { logout } from "../store/authSlice";

export const SESSION_EXPIRED_EVENT = "philmyyshitt:session-expired";
const EXPIRED_FLAG = "philmyyshitt:session-expired";

/** True if the last login ended because the session expired (until the next login). */
export const sessionJustExpired = () => {
  try {
    return sessionStorage.getItem(EXPIRED_FLAG) === "1";
  } catch {
    return false;
  }
};
export const clearSessionExpired = () => {
  try {
    sessionStorage.removeItem(EXPIRED_FLAG);
  } catch {
    /* storage unavailable */
  }
};

// Requests that legitimately answer 401 for a wrong password, not a dead session
const AUTH_ENDPOINTS = /\/user\/(login|signup)$/;

const handleUnauthorized = (error) => {
  const res = error?.response;
  const url = error?.config?.url || "";
  const sentToken = Boolean(error?.config?.headers?.Authorization);

  if (res?.status === 401 && sentToken && !AUTH_ENDPOINTS.test(url)) {
    if (store.getState().auth.isAuthenticated || localStorage.getItem("token")) {
      try {
        sessionStorage.setItem(EXPIRED_FLAG, "1");
      } catch {
        /* storage unavailable */
      }
      store.dispatch(logout());
      window.dispatchEvent(
        new CustomEvent(SESSION_EXPIRED_EVENT, {
          detail: { reason: res.data?.code || "TOKEN_INVALID" },
        }),
      );
    }
  }
  return Promise.reject(error);
};

/** Attach the 401 handler to one or more axios instances (only once each). */
export function installSessionHandling(...instances) {
  for (const instance of instances) {
    if (instance.__brandSession) continue;
    instance.interceptors.response.use((r) => r, handleUnauthorized);
    instance.__brandSession = true;
  }
}

/** Only allow same-site relative paths as post-login destinations. */
export const safeRedirect = (value) =>
  typeof value === "string" && value.startsWith("/") && !value.startsWith("//") && !value.startsWith("/auth")
    ? value
    : "/";
