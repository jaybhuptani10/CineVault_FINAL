import React, { useEffect, useState } from "react";
import axios from "axios";
const ApiCalls = () => {
  const [details, setDetails] = useState([]);
  useEffect =
    (() => {
      const fetchDetails = async () => {
        try {
          const url =
            "https://api.themoviedb.org/3/movie/movie_id?language=en-US";
          const token = import.meta.env.VITE_TMDB_BEARER_TOKEN;
          const options = {
            method: "GET",
            url,
            headers: {
              accept: "application/json",
              Authorization: `Bearer ${token}`,
            },
          };
          const response = await axios.request(options);
          setDetails(response.data.results);
        } catch (error) {
          console.error("Error fetching details:", error);
        }
      };
      fetchDetails();
    },
    []);
  return <div></div>;
};

export default ApiCalls;
