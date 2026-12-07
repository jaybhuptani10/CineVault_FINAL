import { API_BASE } from "./baseUrl";

// All TMDB requests go through our backend (/api/tmdb/...), which adds the
// TMDB credentials server-side, so no TMDB key is ever shipped to the browser.
export const TMDB_API = `${API_BASE}/api/tmdb`;
