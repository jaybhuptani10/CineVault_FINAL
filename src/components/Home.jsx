import React, { useEffect, useState } from "react";
import LiquidChrome from "./component/LiquidChrome";
import Shuffle from "./component/Shuffle";
import Navbar from "./Navbar/Navbar";
import DomeGallery from "./component/DomeGallery";
import ScrollStack, { ScrollStackItem } from "./component/ScrollStack";
import PixelTransition from "./component/PixelTransition";
import Features from "./Home Page comp/Features";
import Movies from "./component/Movies";
import MovieListing from "./Home Page comp/MovieListing";
import { useDispatch, useSelector } from "react-redux";
import { fetchUserProfile } from "../store/authSlice";

const Home = () => {
  const [scrollY, setScrollY] = useState(0);
  const dispatch = useDispatch();
  const auth = useSelector((state) => state.auth);
  console.log("Auth State in Home:", auth);

  useEffect(() => {
    const token = localStorage.getItem("token");
    // If a token exists and we don't already have a user in store, fetch profile
    if (token && !auth?.user) {
      dispatch(fetchUserProfile());
    }
    // only run on mount or when auth.user changes
  }, [dispatch, auth?.user]);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="w-full">
      {/* Main Hero Section */}
      <div className="w-full h-screen relative overflow-hidden">
        <Navbar />

        {/* Background Gallery */}
        <div className="absolute w-full h-full z-0 pointer-events-auto">
          <DomeGallery />
        </div>

        {/* Main Content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center z-20 pointer-events-none px-4 sm:px-6 lg:px-8">
          {/* Cinema Lovers Badge */}
          <div className="bg-[rgba(40,40,60,0.8)] backdrop-blur-md text-white rounded-full px-4 py-2 sm:px-6 sm:py-3 text-sm sm:text-base mb-6 sm:mb-8 font-medium tracking-wide shadow-2xl pointer-events-auto flex items-center z-20 border border-white/20">
            <span className="mr-2 text-lg">⧉</span>{" "}
            {auth.user
              ? `Welcome, ${auth.user.user.fullName}`
              : "Cinema Lovers"}
          </div>

          {/* Main Title */}
          <div className="bg-white/95 backdrop-blur-sm flex items-center justify-center rounded-2xl px-4 py-3 sm:px-8 sm:py-6 mb-6 sm:mb-8 pointer-events-auto z-10 shadow-2xl max-w-xs sm:max-w-4xl mx-4 border border-gray-200">
            <div className="text-center">
              <Shuffle
                text="Welcome To The World Of Cinema"
                shuffleDirection="right"
                duration={1}
                animationMode="evenodd"
                shuffleTimes={1}
                ease="power3.out"
                stagger={0.03}
                threshold={0.1}
                triggerOnce={true}
                triggerOnHover={true}
                respectReducedMotion={true}
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-center justify-center w-full max-w-md sm:max-w-none mx-auto">
            <button className="bg-gradient-to-r cursor-pointer from-purple-600 to-blue-600 text-white rounded-full px-6 py-3 sm:px-8 sm:py-4 text-base sm:text-lg font-bold shadow-2xl pointer-events-auto hover:from-purple-700 hover:to-blue-700 transition-all duration-300 hover:scale-105 hover:shadow-purple-500/25 w-full sm:w-auto">
              {auth.user ? "Profile" : "Get Started"}
            </button>
            <button className="bg-red-800 cursor-pointer backdrop-blur-sm text-white border-2 border-white/40 rounded-full px-6 py-3 sm:px-8 sm:py-4 text-base sm:text-lg font-medium pointer-events-auto hover:bg-white/30 transition-all duration-300 hover:scale-105 w-full sm:w-auto">
              {auth.user ? "Watched Movies" : "Learn More"}
            </button>
          </div>
        </div>

        {/* Enhanced Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-40 pointer-events-none">
          <div className="flex flex-col items-center">
            <p className="text-white text-sm mb-2 font-light tracking-wider drop-shadow-lg">
              SCROLL DOWN
            </p>
            <div className="animate-bounce">
              <div className="w-6 h-10 border-2 border-white/60 rounded-full flex justify-center backdrop-blur-sm bg-black/20">
                <div className="w-1 h-3 bg-white rounded-full mt-2 animate-pulse"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cinematic Transition Section */}
      <div className="relative w-full h-screen overflow-hidden">
        {/* Dynamic Gradient Background */}
        <div
          className="absolute inset-0 bg-gradient-to-b from-white via-gray-300 to-black"
          style={{
            transform: `translateY(${scrollY * 0.3}px)`,
          }}
        ></div>

        {/* Animated Film Strip Effect */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 left-0 w-full h-8 bg-black"></div>
          <div className="absolute bottom-0 left-0 w-full h-8 bg-black"></div>
          {[...Array(12)].map((_, i) => (
            <div
              key={i}
              className="absolute w-4 h-8 bg-black"
              style={{
                left: `${i * 8.33}%`,
                top: 0,
                animation: `slide-${
                  i % 2 ? "left" : "right"
                } 10s linear infinite`,
              }}
            ></div>
          ))}
        </div>

        {/* Floating Movie Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(30)].map((_, i) => (
            <div
              key={i}
              className="absolute opacity-10"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 10}s`,
                animationDuration: `${5 + Math.random() * 10}s`,
              }}
            >
              <div className="w-8 h-12 bg-gradient-to-b from-gray-600 to-gray-800 rounded animate-float-complex shadow-lg"></div>
            </div>
          ))}
        </div>

        {/* Main Transition Content */}
        <div className="relative z-10 flex flex-col items-center justify-center h-full px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-6xl mx-auto">
            <div className="mb-8 sm:mb-12">
              <h2 className="text-4xl sm:text-6xl lg:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-r from-gray-800 via-gray-600 to-black mb-4 sm:mb-6 leading-tight tracking-tight">
                Dive Deeper Into
              </h2>
              <div className="relative">
                <h3 className="text-3xl sm:text-5xl lg:text-7xl font-light text-transparent bg-clip-text bg-gradient-to-r from-gray-600 via-gray-800 to-black mb-6 sm:mb-8 italic">
                  Cinematic Excellence
                </h3>
                <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-32 h-1 bg-gradient-to-r from-transparent via-gray-400 to-transparent rounded-full"></div>
              </div>
            </div>

            <div className="backdrop-blur-sm bg-white/10 rounded-2xl p-6 sm:p-8 border border-white/20 shadow-2xl">
              <p className="text-lg sm:text-xl lg:text-2xl text-gray-700 max-w-4xl mx-auto leading-relaxed font-light">
                Explore our carefully curated collection of films, reviews, and
                cinematic experiences that will transport you to different
                worlds and unlock new perspectives.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Fade Effect */}
        <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-black to-transparent z-20"></div>
      </div>

      {/* Black Sections with Cinematic Design */}
      <div className="bg-black text-white relative">
        {/* Ambient Light Effect */}
        <div className="absolute inset-0 bg-gradient-to-b from-purple-900/5 via-transparent to-blue-900/5 pointer-events-none"></div>
        {/* <div className="min-h-screen py-16 sm:py-20 lg:py-32 px-4 sm:px-6 lg:px-8 relative"></div> */}
        {/* Section 1 - Featured Films */}
        <div className="min-h-screen py-16 sm:py-20 lg:py-32 px-4 sm:px-6 lg:px-8 relative flex flex-col items-center justify-center gap-5 ">
          <h1 className="sm:text-6xl uppercase mb-5 ">Features</h1>
          <Features />
        </div>
        <div className="min-h-screen py-16 sm:py-20 lg:py-32 px-4 sm:px-6 lg:px-8 relative flex flex-col items-center justify-center gap-5 ">
          <h1 className="sm:text-6xl uppercase mb-5 ">Popular Movies</h1>
          <MovieListing endpoint={"popular"} />
          <h1 className="sm:text-6xl uppercase mb-5 ">Top Rated Movies</h1>
          <MovieListing endpoint={"top_rated"} />
        </div>
      </div>

      <style jsx>{`
        @keyframes float-complex {
          0%,
          100% {
            transform: translateY(0px) rotate(0deg) scale(1);
          }
          25% {
            transform: translateY(-15px) rotate(90deg) scale(1.1);
          }
          50% {
            transform: translateY(-30px) rotate(180deg) scale(0.9);
          }
          75% {
            transform: translateY(-15px) rotate(270deg) scale(1.1);
          }
        }

        @keyframes slide-left {
          0% {
            transform: translateX(100vw);
          }
          100% {
            transform: translateX(-100px);
          }
        }

        @keyframes slide-right {
          0% {
            transform: translateX(-100px);
          }
          100% {
            transform: translateX(100vw);
          }
        }

        .animate-float-complex {
          animation: float-complex linear infinite;
        }

        .bg-radial-gradient {
          background: radial-gradient(
            circle at center,
            var(--tw-gradient-stops)
          );
        }

        @media (prefers-reduced-motion: reduce) {
          .animate-float-complex,
          .animate-bounce,
          .animate-pulse {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
};

export default Home;
