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
    email: "",
    fullName: "",
    password: "",
    profilePic: null,
  });
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showOTPVerification, setShowOTPVerification] = useState(false);
  const dispatch = useDispatch();
  // placeholder to keep linter reading; actual dispatch created below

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
      reader.onloadend = () => {
        setPreviewUrl(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async () => {
    const { email, password, fullName: name } = formData;

    if (!email || !password) {
      toast.error("Please fill in all required fields");
      return;
    }

    setIsLoading(true);
    dispatch(setLoading(true));

    try {
      if (isLogin) {
        // Real API call to /user/login
        let response;
        try {
          response = await axios.post(
            "/user/login",
            { email, password },
            { withCredentials: true, validateStatus: () => true }
          );
        } catch (error) {
          throw error;
        }

        if (response.status >= 200 && response.status < 300) {
          // Save token if returned
          const token = response.data?.token;
          if (token) {
            localStorage.setItem("token", token);
            // Optionally save whole auth payload
            localStorage.setItem("auth", JSON.stringify(response.data));
            dispatch(loginSuccess(response.data));
            toast.success("Successfully signed in!");
            setTimeout(() => navigate("/"), 800);
          } else {
            toast.error("Login failed: no token received.");
          }
        } else {
          toast.error(response.data?.message || "Login failed");
        }
      } else {
        // Registration: use FormData if file present, otherwise JSON
        let response;
        if (formData.profilePic) {
          const fd = new FormData();
          fd.append("username", formData.username);
          fd.append("fullName", name);
          fd.append("email", email);
          fd.append("password", password);
          fd.append("profilePic", formData.profilePic);
          response = await axios.post("/user/register", fd, {
            withCredentials: true,
            headers: { "Content-Type": "multipart/form-data" },
            validateStatus: () => true,
          });
        } else {
          response = await axios.post(
            "/user/register",
            { name, email, password },
            { withCredentials: true, validateStatus: () => true }
          );
        }

        if (response.status >= 200 && response.status < 300) {
          toast.success(
            "Please verify your email to complete registration. OTP sent."
          );
          setShowOTPVerification(true);
          startOtpTimer();
          dispatch(registerSuccess(response.data));
          // Optionally save token if returned
          if (response.data?.token) {
            localStorage.setItem("token", response.data.token);
            localStorage.setItem("auth", JSON.stringify(response.data));
          }
          setTimeout(() => navigate("/"), 1000);
        } else {
          toast.error(
            response.data?.message || "Registration failed. Please try again."
          );
        }
      }
    } catch (error) {
      console.error("Error during authentication:", error);
      toast.error(
        error.response?.data?.message || "Network error. Please try again."
      );
      dispatch(setError(error.response?.data?.message || error.message));
    } finally {
      setIsLoading(false);
      dispatch(setLoading(false));
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setFormData({
      username: "",
      email: "",
      fullName: "",
      password: "",
      profilePic: null,
    });
    setPreviewUrl(null);
  };

  return (
    <>
      <div className="min-h-screen  flex items-center justify-center p-4 relative overflow-hidden">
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
                  : "Create your account to get started"}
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
                      className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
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
                      className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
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
                  className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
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
                  className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                />
              </div>

              {!isLogin && (
                <div className="relative">
                  <Image className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  {/* Replace URL input with a file input (hidden) and a clickable label */}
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
                    className="w-full block pl-10 pr-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent cursor-pointer"
                  >
                    {formData.profilePic
                      ? formData.profilePic.name
                      : "Upload profile picture "}
                  </label>
                  {/* Preview */}
                  {previewUrl && (
                    <div className="mt-2">
                      <img
                        src={previewUrl}
                        alt="Profile preview"
                        className="w-24 h-24 rounded-full object-cover border border-white/20"
                      />
                    </div>
                  )}
                </div>
              )}

              {isLogin && (
                <div className="text-right">
                  <button
                    type="button"
                    className="text-purple-400 hover:text-purple-300 text-sm transition-colors"
                  >
                    Forgot password?
                  </button>
                </div>
              )}

              <button
                onClick={handleSubmit}
                className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-lg hover:from-purple-700 hover:to-pink-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-transparent transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-purple-500/50"
              >
                {isLogin ? "Sign In" : "Create Account"}
              </button>
            </div>

            <div className="mt-6 text-center">
              <p className="text-gray-300">
                {isLogin
                  ? "Don't have an account? "
                  : "Already have an account? "}
                <button
                  onClick={toggleMode}
                  className="text-purple-400 hover:text-purple-300 font-semibold transition-colors"
                >
                  {isLogin ? "Sign Up" : "Sign In"}
                </button>
              </p>
            </div>

            <div className="mt-6 flex items-center">
              <div className="flex-1 border-t border-white/20"></div>
              <span className="px-4 text-gray-400 text-sm">OR</span>
              <div className="flex-1 border-t border-white/20"></div>
            </div>

            <div className="mt-6 space-y-3">
              <button className="w-full py-3 bg-white/5 border border-white/20 rounded-lg text-white hover:bg-white/10 transition-all flex items-center justify-center gap-2">
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="currentColor"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                Continue with Google
              </button>
            </div>
          </div>

          <p className="text-center text-gray-400 text-sm mt-6">
            By continuing, you agree to our Terms & Privacy Policy
          </p>
        </div>
      </div>

      {/* Toast container so toast messages appear */}
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
      />
    </>
  );
};

export default Auth;
