import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./components/Home";
import Navbar from "./components/Navbar/Navbar";
import Movies from "./components/component/Movies";
import Detailed from "./components/Details/Detailed";
import Profile from "./components/Profile/Profile";
import axios from "axios";
import Auth from "./components/auth/Auth";
import { useSelector } from "react-redux";

// Axios global settings
axios.defaults.baseURL = "http://localhost:8000/"; // <-- Set your API base URL here
axios.defaults.headers.common["Content-Type"] = "application/json";

const App = () => {
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const user = useSelector((state) => state.auth.user);
  console.log("Auth State:", { isAuthenticated, user });
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/movie" element={<Movies />} />
        <Route path="/movie/:id" element={<Detailed />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/auth" element={<Auth />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
