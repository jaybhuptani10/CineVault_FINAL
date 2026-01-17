import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import ScrollToTop from "./components/ScrollToTop";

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
import ListDetails from "./components/Profile/ListDetails";
import Social from "./pages/Social";
import UserProfile from "./pages/UserProfile";
import PublicListView from "./components/Lists/PublicListView";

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
  (error) => Promise.reject(error),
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
      <ScrollToTop />
      {/* Navbar placed here so it renders on every route */}
      <Navbar />
      <main>
        <Routes>
          <Route
            path="/"
            element={isAuthenticated ? <Home /> : <LandingPage />}
          />
          <Route path="/movie" element={<Movies />} />
          <Route path="/movie/:id" element={<Detailed />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/profile/:userId" element={<UserProfile />} />
          <Route path="/:username" element={<UserProfile />} />
          <Route path="/lists/:listId" element={<ListDetails />} />
          <Route path="/list/:listId" element={<PublicListView />} />
          <Route path="/social" element={<Social />} />
          <Route path="/auth" element={<Auth />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
};

export default App;
