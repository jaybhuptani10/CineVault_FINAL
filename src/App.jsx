import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./components/Home";
import Navbar from "./components/Navbar/Navbar";
import Movies from "./components/component/Movies";
import Detailed from "./components/Details/Detailed";

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/movie" element={<Movies />} />
        <Route path="/movie/:id" element={<Detailed />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
