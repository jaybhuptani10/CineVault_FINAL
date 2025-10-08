import React, { useEffect } from "react";
import Slider from "../component/Slider";
import { useDispatch, useSelector } from "react-redux";
import { fetchMovies } from "../../store/moviesSlice";

const MovieListing = ({ endpoint }) => {
  const dispatch = useDispatch();
  const movies = useSelector(
    (state) => state.movies.moviesByEndpoint[endpoint] || []
  );
  const loading = useSelector(
    (state) => state.movies.loadingByEndpoint[endpoint]
  );
  const error = useSelector((state) => state.movies.errorByEndpoint[endpoint]);
  console.log(movies);

  useEffect(() => {
    dispatch(fetchMovies(endpoint));
  }, [dispatch]);

  return (
    <div>
      <Slider movies={movies} loading={loading} error={error} />
    </div>
  );
};

export default MovieListing;
