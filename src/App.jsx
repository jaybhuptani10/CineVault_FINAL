import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar/Navbar";
import Movies from "./components/component/Movies";
import Detailed from "./components/Details/Detailed";
import Profile from "./components/Profile/Profile";
import axios from "axios";
import Auth from "./components/auth/Auth";
import { useDispatch, useSelector } from "react-redux";
import { fetchUserProfile } from "./store/authSlice";
import LandingPage from "./components/LandindPage";
import Home from "./components/Home Page comp/Home/Home";

// Axios global settings
axios.defaults.baseURL = import.meta.env.VITE_BACKEND_URL; // <-- Set your API base URL here
axios.defaults.headers.common["Content-Type"] = "application/json";
axios.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      // Prevent double prefixing
      config.headers.Authorization = token.startsWith("Bearer ")
        ? token
        : `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

const App = () => {
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state) => state.auth);
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      dispatch(fetchUserProfile());
    }
  }, [dispatch]);
  return (
    <BrowserRouter>
      {/* Navbar placed here so it renders on every route */}
      <Navbar />
      <Routes>
        <Route
          path="/"
          element={isAuthenticated ? <Home /> : <LandingPage />}
        />
        <Route path="/movie" element={<Movies />} />
        <Route path="/movie/:id" element={<Detailed />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/auth" element={<Auth />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
