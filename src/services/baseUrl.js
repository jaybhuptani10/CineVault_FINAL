// One place that decides which backend the app talks to.
export const API_BASE = window.location.hostname.includes("vercel.app")
  ? "https://cinevault-final-backend.onrender.com"
  : import.meta.env.VITE_BACKEND_URL;
