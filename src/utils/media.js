// Movies and TV shows share the backend's "movie" storage. TV entries are saved
// with a namespaced id ("tv-1396") so they never collide with a movie that has
// the same TMDB number.

const TV_PREFIX = "tv-";

export const isTvId = (id) => String(id ?? "").startsWith(TV_PREFIX);

/** Storage id for a TMDB TV show id. */
export const tvStoreId = (tmdbId) => `${TV_PREFIX}${tmdbId}`;

/** In-app page for a stored id ("603" → /movie/603, "tv-1396" → /tv/1396). */
export const titlePath = (id) =>
  isTvId(id) ? `/tv/${String(id).slice(TV_PREFIX.length)}` : `/movie/${id}`;

/** Page for a TMDB item that carries media_type (search, combined credits). */
export const tmdbItemPath = (item) =>
  item.media_type === "tv" ? `/tv/${item.id}` : `/movie/${item.id}`;
