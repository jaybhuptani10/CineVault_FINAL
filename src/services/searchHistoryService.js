import apiClient from "./apiClient";

export const logSearch = (query) => {
  if (!query || query.trim().length < 2) return;

  apiClient
    .post("/api/search/log", {
      query: query.trim(),
      source: "search-modal",
    })
    .catch(() => {
      // intentionally ignored
    });
};

export const logSearchClick = ({ query, item }) => {
  apiClient
    .post("/api/search/log", {
      query,
      source: "search-modal",
      clicked: true,
      clickedItemId: item.id,
      clickedItemType: item.media_type,
    })
    .catch(() => {});
};

export const getRecentSearches = () => {
  return apiClient.get("/api/search/recent");
};
