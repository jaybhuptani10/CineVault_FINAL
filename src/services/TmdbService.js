// src/services/tmdbSearch.js
import axios from "axios";

const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const TMDB_API_KEY = "2b0f51867509e8f7e3f6bba104314bb8"; // v3 key (use this for search)

/**
 * Performs a TMDB multi-search (movies, TV shows, and people)
 * @param {string} query - The search query
 * @returns {Promise<Array>} - Array of results
 */
export const searchTMDB = async (query) => {
  if (!query.trim()) return [];

  try {
    const response = await axios.get(`${TMDB_BASE_URL}/search/multi`, {
      params: {
        api_key: TMDB_API_KEY, // ✅ v3 key — always works
        query,
        include_adult: false,
        language: "en-US",
        page: 1,
      },
    });

    return response.data.results;
  } catch (error) {
    console.error("TMDB Search Error:", error.response?.data || error.message);
    return [];
  }
};
