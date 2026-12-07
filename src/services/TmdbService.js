import axios from "axios";
import { TMDB_API } from "./tmdb";

/**
 * Performs a TMDB multi-search (movies, TV shows, and people)
 * @param {string} query - The search query
 * @returns {Promise<Array>} - Array of results
 */
export const searchTMDB = async (query) => {
  if (!query.trim()) return [];

  try {
    const response = await axios.get(`${TMDB_API}/search/multi`, {
      params: {
        query,
        include_adult: false,
        language: "en-US",
        page: 1,
      },
    });

    return response.data.results;
  } catch {
    return [];
  }
};
