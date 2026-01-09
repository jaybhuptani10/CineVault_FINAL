import React, { useState, useEffect } from "react";
import { X, Film } from "lucide-react";
import { Link } from "react-router-dom";
import SearchBar from "./SearchBar";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const menuItems = [
    { id: "01", label: "HOME", path: "/" },
    { id: "02", label: "MOVIES", path: "/movie" },
    { id: "03", label: "SOCIAL", path: "/social" },
    { id: "04", label: "PROFILE", path: "/profile" },
  ];

  const socials = ["Twitter", "GitHub", "LinkedIn"];

  return (
    <>
      {/* Main Navbar */}
      <nav
        className={`fixed w-full top-0 left-0 right-0 z-40 transition-all duration-300 border-b border-white/5 ${
          scrolled
            ? "bg-black/90 backdrop-blur-md shadow-lg py-3"
            : "bg-black/50 backdrop-blur-sm py-1"
        }`}
      >
        <div className="max-w-8xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          {/* Logo - Fixed width to prevent collision */}
          <Link to="/" className="flex items-center gap-2 flex-shrink-0">
            <div className="w-8 h-8 bg-gradient-to-br from-red-600 to-rose-600 rounded-lg flex items-center justify-center flex-shrink-0">
              <Film className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl sm:text-2xl font-cinzel font-bold bg-gradient-to-r from-red-500 to-rose-500 bg-clip-text text-transparent whitespace-nowrap">
              CINEVAULT
            </span>
          </Link>

          {/* Right side - Search and Menu */}
          <div className="flex items-center gap-3 sm:gap-4">
            {/* Search bar - shown on small+ screens */}
            <div className="hidden sm:block">
              <SearchBar />
            </div>

            {/* Hamburger Button */}
            <button
              onClick={() => setIsOpen(true)}
              className="relative w-10 h-10 flex flex-col items-center justify-center gap-1.5 group flex-shrink-0"
              aria-label="Open menu"
            >
              <span className="w-7 h-0.5 bg-white transition-all duration-300 group-hover:w-8 group-hover:bg-red-500"></span>
              <span className="w-7 h-0.5 bg-white transition-all duration-300 group-hover:w-6 group-hover:bg-red-500"></span>
              <span className="w-7 h-0.5 bg-white transition-all duration-300 group-hover:w-8 group-hover:bg-red-500"></span>
            </button>
          </div>
        </div>
      </nav>

      {/* Overlay */}
      <div
        className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity duration-500 ${
          isOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setIsOpen(false)}
      />

      {/* Side Menu */}
      <div
        className={`fixed top-0 right-0 h-full w-full sm:w-96 bg-gradient-to-br from-gray-900 via-black to-gray-900 z-50 shadow-2xl transition-transform duration-700 ease-in-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Close Button */}
        <button
          onClick={() => setIsOpen(false)}
          className="absolute top-6 right-6 text-white hover:text-red-500 transition-colors duration-300 group"
          aria-label="Close menu"
        >
          <X className="w-8 h-8 group-hover:rotate-90 transition-transform duration-300" />
        </button>

        {/* Menu Content */}
        <div className="h-full flex flex-col justify-between p-12 pt-24">
          {/* Navigation Links */}
          <nav className="space-y-2">
            {menuItems.map((item, index) => (
              <Link
                key={item.id}
                to={item.path}
                onClick={() => setIsOpen(false)}
                className={`block group transition-all duration-500 ${
                  isOpen
                    ? "translate-x-0 opacity-100"
                    : "translate-x-20 opacity-0"
                }`}
                style={{
                  transitionDelay: isOpen ? `${index * 100 + 200}ms` : "0ms",
                }}
              >
                <div className="flex items-baseline gap-4 py-3 border-b border-gray-800 group-hover:border-red-500 transition-colors duration-300">
                  <span className="text-red-500 text-sm font-light">
                    {item.id}
                  </span>
                  <span className="text-white text-3xl sm:text-4xl font-bold tracking-tight group-hover:text-red-500 group-hover:translate-x-2 transition-all duration-300">
                    {item.label}
                  </span>
                </div>
              </Link>
            ))}
          </nav>

          {/* Socials */}
          <div
            className={`transition-all duration-500 ${
              isOpen ? "translate-y-0 opacity-100" : "translate-y-10 opacity-0"
            }`}
            style={{ transitionDelay: isOpen ? "600ms" : "0ms" }}
          >
            <h3 className="text-red-500 text-sm font-light mb-4">Socials</h3>
            <div className="flex gap-6">
              {socials.map((social, index) => (
                <a
                  key={social}
                  href={`#${social.toLowerCase()}`}
                  className="text-white hover:text-red-500 transition-all duration-300 hover:scale-110"
                  style={{
                    transitionDelay: isOpen ? `${700 + index * 50}ms` : "0ms",
                  }}
                >
                  {social}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Decorative Elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-red-500/10 rounded-full blur-3xl -z-10 animate-pulse" />
        <div
          className="absolute bottom-0 left-0 w-48 h-48 bg-rose-500/10 rounded-full blur-3xl -z-10 animate-pulse"
          style={{ animationDelay: "1s" }}
        />
      </div>
    </>
  );
}
