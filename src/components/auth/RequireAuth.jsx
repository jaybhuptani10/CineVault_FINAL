import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { sessionJustExpired } from "../../services/session";

/** Sends logged-out visitors to /auth and brings them back here afterwards. */
const RequireAuth = ({ children }) => {
  const isAuthenticated = useSelector((s) => s.auth.isAuthenticated);
  const location = useLocation();
  if (!isAuthenticated) {
    const back = encodeURIComponent(`${location.pathname}${location.search}`);
    const expired = sessionJustExpired() ? "expired=1&" : "";
    return <Navigate to={`/auth?${expired}redirect=${back}`} replace />;
  }
  return children;
};

export default RequireAuth;
