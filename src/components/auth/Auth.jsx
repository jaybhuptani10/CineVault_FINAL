import React, { useState } from "react";
import { Film, Mail, Lock, User, Image } from "lucide-react";
import Lightning from "../component/Lightning";
import axios from "axios";
import { useDispatch } from "react-redux";
import {
  loginSuccess,
  registerSuccess,
  setLoading,
  setError,
} from "../../store/authSlice";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const Auth = () => {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    username: "",
    fullName: "",
    email: "",
    password: "",
    profilePic: null,
  });
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({
        ...formData,
        profilePic: file,
      });
      const reader = new FileReader();
      reader.onloadend = () => setPreviewUrl(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async () => {
    const { username, fullName, email, password, profilePic } = formData;

    if (!email || !password || (!isLogin && (!username || !fullName))) {
      toast.error("Please fill all required fields");
      return;
    }

    setIsLoading(true);
    dispatch(setLoading(true));

    try {
      let response;

      if (isLogin) {
        // --- LOGIN ---
        response = await axios.post("/user/login", { email, password });

        if (response.status >= 200 && response.status < 300) {
          const token = response.data?.token;
          if (token) {
            localStorage.setItem("token", token);
            localStorage.setItem("auth", JSON.stringify(response.data.user));
            dispatch(loginSuccess({ user: response.data.user, token }));

            toast.success("Logged in successfully!");
            setTimeout(() => navigate("/"), 800);
          } else {
            toast.error("Login failed — no token received.");
          }
        } else {
          toast.error(response.data?.error || "Login failed.");
        }
      } else {
        // --- SIGNUP ---
        const fd = new FormData();
        fd.append("username", username);
        fd.append("fullName", fullName);
        fd.append("email", email);
        fd.append("password", password);
        if (profilePic) fd.append("profilePic", profilePic);

        response = await axios.post("/user/signup", fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        if (response.status >= 200 && response.status < 300) {
          const token = response.data?.token;
          localStorage.setItem("token", token);
          localStorage.setItem("auth", JSON.stringify(response.data.user));
          dispatch(registerSuccess({ user: response.data.user, token }));

          toast.success("Account created successfully!");
          setTimeout(() => navigate("/"), 800);
        } else {
          toast.error(response.data?.error || "Registration failed.");
        }
      }
    } catch (error) {
      console.error("Auth error:", error);
      toast.error(error.response?.data?.error || "Network error");
      dispatch(setError(error.response?.data?.error || error.message));
    } finally {
      setIsLoading(false);
      dispatch(setLoading(false));
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setFormData({
      username: "",
      fullName: "",
      email: "",
      password: "",
      profilePic: null,
    });
    setPreviewUrl(null);
  };

  return (
    <>
      <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
        <Lightning hue={280} speed={0.5} intensity={1} size={3} />
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse top-0 left-0"></div>
          <div className="absolute w-96 h-96 bg-indigo-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse bottom-0 right-0"></div>
        </div>

        <div className="relative w-full max-w-md">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full mb-4 shadow-lg shadow-purple-500/50">
              <Film className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-white mb-2">CineVault</h1>
            <p className="text-gray-300">
              Your gateway to endless entertainment
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-8 border border-white/20">
            <div className="mb-6">
              <h2 className="text-3xl font-bold text-white mb-2">
                {isLogin ? "Welcome Back" : "Join Us"}
              </h2>
              <p className="text-gray-300">
                {isLogin
                  ? "Sign in to continue your movie journey"
                  : "Create your CineVault account"}
              </p>
            </div>

            <div className="space-y-4">
              {!isLogin && (
                <>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      name="username"
                      value={formData.username}
                      onChange={handleChange}
                      placeholder="Username"
                      className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>

                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleChange}
                      placeholder="Full Name"
                      className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                </>
              )}

              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Email"
                  className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Password"
                  className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              {!isLogin && (
                <div className="relative">
                  <Image className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="file"
                    accept="image/*"
                    name="profilePic"
                    id="profilePicInput"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <label
                    htmlFor="profilePicInput"
                    className="w-full block pl-10 pr-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 cursor-pointer"
                  >
                    {formData.profilePic
                      ? formData.profilePic.name
                      : "Upload Profile Picture"}
                  </label>
                  {previewUrl && (
                    <div className="mt-2 flex justify-center">
                      <img
                        src={previewUrl}
                        alt="Preview"
                        className="w-24 h-24 rounded-full object-cover border border-white/20"
                      />
                    </div>
                  )}
                </div>
              )}

              <button
                onClick={handleSubmit}
                disabled={isLoading}
                className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-lg hover:from-purple-700 hover:to-pink-700 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
              >
                {isLoading
                  ? "Loading..."
                  : isLogin
                  ? "Sign In"
                  : "Create Account"}
              </button>
            </div>

            <div className="mt-6 text-center text-gray-300">
              {isLogin
                ? "Don't have an account? "
                : "Already have an account? "}
              <button
                onClick={toggleMode}
                className="text-purple-400 hover:text-purple-300 font-semibold"
              >
                {isLogin ? "Sign Up" : "Sign In"}
              </button>
            </div>
          </div>

          <p className="text-center text-gray-400 text-sm mt-6">
            By continuing, you agree to CineVault's Terms & Privacy Policy
          </p>
        </div>
      </div>

      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
      />
    </>
  );
};

export default Auth;
