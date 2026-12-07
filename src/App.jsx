import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import ScrollToTop from "./components/ScrollToTop";

import Navbar from "./components/Navbar/Navbar";
import Movies from "./pages/Movies";
import Detailed from "./components/Details/Detailed";
import Profile from "./components/Profile/Profile";
import axios from "axios";
import Auth from "./components/auth/Auth";
import { useDispatch, useSelector } from "react-redux";
import { fetchUserProfile } from "./store/authSlice";
import LandingPage from "./pages/LandingPage";
import Home from "./components/Home/Home";
import ListDetails from "./components/Profile/ListDetails";
import Social from "./pages/Social";
import UserProfile from "./pages/UserProfile";
import PublicListView from "./components/Lists/PublicListView";
import TvShows from "./pages/TvShows";
import TvDetails from "./pages/TvDetails";
import PersonDetails from "./pages/PersonDetails";
import CollectionDetails from "./pages/CollectionDetails";
import SessionWatcher from "./components/auth/SessionWatcher";
import RequireAuth from "./components/auth/RequireAuth";
import { ToastContainer } from "react-toastify";
import apiClient from "./services/apiClient";
import { installSessionHandling } from "./services/session";
import { API_BASE } from "./services/baseUrl";
import ChatProvider from "./components/Chat/ChatProvider";
import Messages from "./pages/Messages";

// Axios global settings
axios.defaults.baseURL = API_BASE;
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
// Log out everywhere when the backend says the session is no longer valid
installSessionHandling(axios, apiClient);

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
      <ChatProvider>
      <ScrollToTop />
      <SessionWatcher />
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
          <Route path="/tv" element={<TvShows />} />
          <Route path="/tv/:id" element={<TvDetails />} />
          <Route path="/person/:id" element={<PersonDetails />} />
          <Route path="/collection/:id" element={<CollectionDetails />} />
          <Route path="/profile" element={<RequireAuth><Profile /></RequireAuth>} />
          <Route path="/profile/:userId" element={<UserProfile />} />
          <Route path="/:username" element={<UserProfile />} />
          <Route path="/lists/:listId" element={<RequireAuth><ListDetails /></RequireAuth>} />
          <Route path="/list/:listId" element={<PublicListView />} />
          <Route path="/social" element={<Social />} />
          <Route path="/messages" element={<RequireAuth><Messages /></RequireAuth>} />
          <Route path="/messages/:userId" element={<RequireAuth><Messages /></RequireAuth>} />
          <Route path="/auth" element={<Auth />} />
        </Routes>
      </main>
      <ToastContainer
        position="bottom-right"
        autoClose={3500}
        theme="dark"
        newestOnTop
        toastClassName="!rounded-2xl !border !border-white/10 !bg-[#141418] !font-montserrat !text-sm"
      />
      </ChatProvider>
    </BrowserRouter>
  );
};

export default App;
