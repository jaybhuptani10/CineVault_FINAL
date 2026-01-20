import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  Film,
  Users,
  Star,
  TrendingUp,
  Heart,
  PlayCircle,
  Award,
  Sparkles,
  Eye,
  Bookmark,
  MessageCircle,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { fetchUserProfile } from "../store/authSlice";
import MovieListing from "../components/Home/MovieListing";
import DomeGallery from "../components/UI/DomeGallery";
import Shuffle from "../components/UI/Shuffle";

const LandingPage = () => {
  const [scrollY, setScrollY] = useState(0);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const auth = useSelector((state) => state.auth);
  const { scrollYProgress } = useScroll();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token && !auth?.user) {
      dispatch(fetchUserProfile());
    }
  }, [dispatch, auth?.user]);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const features = [
    {
      icon: Film,
      title: "Track Every Frame",
      description:
        "Log your cinematic journey with detailed ratings, reviews, and personal notes for every film you experience.",
      gradient: "from-purple-600 via-purple-500 to-pink-500",
    },
    {
      icon: Users,
      title: "Social Cinema",
      description:
        "Connect with fellow film enthusiasts, follow their watchlists, and discover what's trending in your circle.",
      gradient: "from-blue-600 via-blue-500 to-cyan-500",
    },
    {
      icon: Star,
      title: "Rate & Critique",
      description:
        "Share your perspective with in-depth reviews, star ratings, and thoughtful commentary on every film.",
      gradient: "from-yellow-600 via-yellow-500 to-orange-500",
    },
    {
      icon: Bookmark,
      title: "Curated Collections",
      description:
        "Build custom watchlists, organize by genre, mood, or director. Your personal film library, perfected.",
      gradient: "from-red-600 via-red-500 to-pink-500",
    },
    {
      icon: TrendingUp,
      title: "Discover Masterpieces",
      description:
        "Explore trending films, hidden gems, and AI-powered recommendations tailored to your unique taste.",
      gradient: "from-green-600 via-green-500 to-emerald-500",
    },
    {
      icon: Award,
      title: "Cinephile Achievements",
      description:
        "Unlock exclusive badges, climb leaderboards, and showcase your expertise as a true film connoisseur.",
      gradient: "from-indigo-600 via-indigo-500 to-purple-500",
    },
  ];

  // Animation variants
  const fadeInUp = {
    hidden: { opacity: 0, y: 60 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: "easeOut" },
    },
  };

  const fadeInLeft = {
    hidden: { opacity: 0, x: -60 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.6, ease: "easeOut" },
    },
  };

  const fadeInRight = {
    hidden: { opacity: 0, x: 60 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.6, ease: "easeOut" },
    },
  };

  const scaleIn = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: { duration: 0.5, ease: "easeOut" },
    },
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.1,
      },
    },
  };

  return (
    <div className="w-full bg-black text-white overflow-x-hidden">
      {/* Import Cinematic Fonts */}
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600;700;800;900&family=Montserrat:wght@300;400;500;600;700;800;900&family=Playfair+Display:wght@400;500;600;700;800;900&display=swap');
          
          .font-cinzel {
            font-family: 'Cinzel', serif;
            letter-spacing: 0.05em;
          }
          
          .font-montserrat {
            font-family: 'Montserrat', sans-serif;
          }
          
          .font-playfair {
            font-family: 'Playfair Display', serif;
          }
        `}
      </style>

      {/* ORIGINAL HERO SECTION */}
      <div className="w-full h-screen relative overflow-hidden z-20">
        <div className="absolute w-full h-full z-0 pointer-events-auto">
          <DomeGallery />
        </div>

        <div className="absolute inset-0 flex flex-col items-center justify-center z-20 pointer-events-none px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="bg-[rgba(40,40,60,0.8)] backdrop-blur-md text-white rounded-full px-4 py-2 sm:px-6 sm:py-3 text-sm sm:text-base mb-6 sm:mb-8 font-montserrat font-medium tracking-wide shadow-2xl pointer-events-auto flex items-center z-20 border border-white/20"
          >
            <span className="mr-2 text-lg">⧉</span>
            {auth.user
              ? `Welcome, ${auth.user.fullName || auth.user.username}`
              : "Cinema Lovers"}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="bg-white/95 backdrop-blur-sm flex items-center justify-center rounded-2xl px-4 py-3 sm:px-8 sm:py-6 mb-6 sm:mb-8 pointer-events-auto z-10 shadow-2xl max-w-xs sm:max-w-4xl mx-4 border border-gray-200"
          >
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
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-center justify-center w-full max-w-md sm:max-w-none mx-auto"
          >
            <button
              onClick={() => navigate(auth.user ? "/home" : "/auth")}
              className="bg-gradient-to-r cursor-pointer from-purple-600 to-blue-600 text-white rounded-full px-6 py-3 sm:px-8 sm:py-4 text-base sm:text-lg font-montserrat font-bold shadow-2xl pointer-events-auto hover:from-purple-700 hover:to-blue-700 transition-all duration-300 hover:scale-105 hover:shadow-purple-500/25 w-full sm:w-auto cursor-pointer"
            >
              {auth.user ? "Go to Dashboard" : "Start Your Journey"}
            </button>
            <button
              onClick={() => {
                document
                  .getElementById("features")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
              className="bg-white/20 cursor-pointer backdrop-blur-sm text-white border-2 border-white/40 rounded-full px-6 py-3 sm:px-8 sm:py-4 text-base sm:text-lg font-montserrat font-medium pointer-events-auto hover:bg-white/30 transition-all duration-300 hover:scale-105 w-full sm:w-auto cursor-pointer"
            >
              Explore Features
            </button>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1 }}
          className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-40 pointer-events-none"
        >
          <div className="flex flex-col items-center">
            <p className="text-white text-sm mb-2 font-montserrat font-light tracking-wider drop-shadow-lg">
              SCROLL DOWN
            </p>
            <div className="animate-bounce">
              <div className="w-6 h-10 border-2 border-white/60 rounded-full flex justify-center backdrop-blur-sm bg-black/20">
                <div className="w-1 h-3 bg-white rounded-full mt-2 animate-pulse"></div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Cinematic Transition Section */}
      <div className="relative w-full min-h-screen overflow-hidden bg-gradient-to-b from-black via-gray-900 to-black">
        <div className="absolute inset-0 opacity-10 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMDAiIGhlaWdodD0iMzAwIj48ZmlsdGVyIGlkPSJhIj48ZmVUdXJidWxlbmNlIGJhc2VGcmVxdWVuY3k9Ii43NSIgc3RpdGNoVGlsZXM9InN0aXRjaCIgdHlwZT0iZnJhY3RhbE5vaXNlIi8+PGZlQ29sb3JNYXRyaXggdHlwZT0ic2F0dXJhdGUiIHZhbHVlcz0iMCIvPjwvZmlsdGVyPjxwYXRoIGQ9Ik0wIDBoMzAwdjMwMEgweiIgZmlsdGVyPSJ1cmwoI2EpIiBvcGFjaXR5PSIuMDUiLz48L3N2Zz4=')]"></div>

        <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center max-w-6xl mx-auto">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.3 }}
              variants={fadeInUp}
              className="mb-12"
            >
              <h2 className="font-cinzel text-4xl sm:text-5xl md:text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-gray-200 via-white to-gray-200 mb-6 leading-tight">
                Immerse Yourself In
              </h2>
              <div className="relative">
                <h3 className="font-playfair text-3xl sm:text-4xl md:text-6xl font-light text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 mb-8 italic">
                  The Art of Storytelling
                </h3>
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: "12rem" }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, delay: 0.3 }}
                  className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 h-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent rounded-full"
                ></motion.div>
              </div>
            </motion.div>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.3 }}
              variants={scaleIn}
              className="backdrop-blur-md bg-white/5 rounded-3xl p-8 sm:p-12 border border-white/10 shadow-2xl"
            >
              <p className="font-montserrat text-lg sm:text-xl md:text-2xl text-gray-300 max-w-4xl mx-auto leading-relaxed">
                Experience cinema like never before. Track your journey through
                thousands of films, connect with passionate cinephiles, and
                discover stories that move you.
              </p>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <section id="features" className="relative py-24 md:py-32 bg-black">
        <div className="absolute inset-0 bg-gradient-radial from-purple-900/20 via-transparent to-transparent opacity-50"></div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={fadeInUp}
            className="text-center mb-20"
          >
            <div className="inline-block mb-6">
              <span className="font-montserrat text-sm tracking-[0.3em] text-purple-400 uppercase">
                Features
              </span>
            </div>
            <h2 className="font-cinzel text-4xl sm:text-5xl md:text-6xl font-bold mb-6">
              <span className="bg-gradient-to-r from-white via-gray-100 to-white bg-clip-text text-transparent">
                Your Cinema Companion
              </span>
            </h2>
            <motion.div
              initial={{ width: 0 }}
              whileInView={{ width: "6rem" }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="h-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent mx-auto"
            ></motion.div>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {features.map((feature, index) => (
              <motion.div
                key={index}
                variants={fadeInUp}
                whileHover={{ scale: 1.05, y: -10 }}
                transition={{ duration: 0.3 }}
                className="group relative bg-gradient-to-br from-gray-900/80 to-black/80 backdrop-blur-xl border border-gray-800 rounded-2xl p-8 hover:border-purple-500/50 transition-all duration-500 hover:shadow-2xl overflow-hidden"
              >
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-500`}
                ></div>

                <motion.div
                  whileHover={{ rotate: 360, scale: 1.1 }}
                  transition={{ duration: 0.6 }}
                  className="relative mb-6"
                >
                  <div
                    className={`inline-flex p-4 bg-gradient-to-br ${feature.gradient} rounded-xl shadow-lg`}
                  >
                    <feature.icon className="w-8 h-8 text-white" />
                  </div>
                </motion.div>

                <h3 className="font-cinzel text-2xl font-bold mb-4 text-white group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-purple-400 group-hover:to-pink-400 transition-all duration-300">
                  {feature.title}
                </h3>
                <p className="font-montserrat text-gray-400 leading-relaxed group-hover:text-gray-300 transition-colors">
                  {feature.description}
                </p>

                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-purple-500/10 to-transparent rounded-bl-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Movies Showcase */}
      <section className="relative py-24 md:py-32 bg-gradient-to-b from-black via-gray-900 to-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={fadeInLeft}
            className="mb-20"
          >
            <div className="text-center mb-12">
              <span className="font-montserrat text-sm tracking-[0.3em] text-yellow-400 uppercase mb-4 block">
                Now Playing
              </span>
              <h2 className="font-cinzel text-4xl sm:text-5xl md:text-6xl font-bold">
                <span className="bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400 bg-clip-text text-transparent">
                  Trending Cinema
                </span>
              </h2>
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: "6rem" }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="h-1 bg-gradient-to-r from-transparent via-yellow-500 to-transparent mx-auto mt-6"
              ></motion.div>
            </div>
            <MovieListing endpoint="popular" />
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={fadeInRight}
          >
            <div className="text-center mb-12">
              <span className="font-montserrat text-sm tracking-[0.3em] text-green-400 uppercase mb-4 block">
                Critics' Choice
              </span>
              <h2 className="font-cinzel text-4xl sm:text-5xl md:text-6xl font-bold">
                <span className="bg-gradient-to-r from-green-400 via-emerald-400 to-teal-400 bg-clip-text text-transparent">
                  Masterpieces
                </span>
              </h2>
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: "6rem" }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="h-1 bg-gradient-to-r from-transparent via-green-500 to-transparent mx-auto mt-6"
              ></motion.div>
            </div>
            <MovieListing endpoint="top_rated" />
          </motion.div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-900 via-black to-blue-900">
          <div className="absolute inset-0 opacity-20">
            {[...Array(30)].map((_, i) => (
              <div
                key={i}
                className="absolute rounded-full bg-white"
                style={{
                  width: Math.random() * 2 + 1 + "px",
                  height: Math.random() * 2 + 1 + "px",
                  left: Math.random() * 100 + "%",
                  top: Math.random() * 100 + "%",
                  animation: `twinkle ${Math.random() * 3 + 2}s infinite ${
                    Math.random() * 2
                  }s`,
                }}
              />
            ))}
          </div>
        </div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={scaleIn}
          className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center"
        >
          <h2 className="font-cinzel text-4xl sm:text-5xl md:text-6xl font-bold mb-6 leading-tight">
            <span className="text-white">Begin Your</span>
            <br />
            <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent">
              Cinematic Odyssey
            </span>
          </h2>
          <p className="font-montserrat text-xl text-gray-300 mb-12 max-w-2xl mx-auto">
            Join thousands of film lovers in documenting, discovering, and
            celebrating the art of cinema
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate(auth.user ? "/home" : "/auth")}
            className="group relative px-12 py-5 bg-white text-black rounded-full font-montserrat font-bold text-xl overflow-hidden transition-all duration-300 hover:shadow-2xl hover:shadow-white/50 cursor-pointer"
          >
            <span className="relative z-10">
              {auth.user ? "Enter Your Vault" : "Start Free Today"}
            </span>
            <div className="absolute inset-0 bg-gradient-to-r from-purple-400 to-pink-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          </motion.button>
        </motion.div>
      </section>

      <style jsx>{`
        @keyframes twinkle {
          0%,
          100% {
            opacity: 0.2;
          }
          50% {
            opacity: 1;
          }
        }

        .bg-gradient-radial {
          background: radial-gradient(
            circle at center,
            var(--tw-gradient-stops)
          );
        }
      `}</style>
    </div>
  );
};

export default LandingPage;
