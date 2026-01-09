import React, { useState, useRef } from "react";
import {
  Film,
  Mail,
  Lock,
  User,
  Upload,
  MapPin,
  Tag,
  X,
  Camera,
  Check,
} from "lucide-react";
import ReactCrop from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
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
    bio: "",
    location: "",
    interests: [],
    profilePic: null,
  });

  // Image cropping states
  const [imageSrc, setImageSrc] = useState(null);
  const [crop, setCrop] = useState({ aspect: 1, unit: "%", width: 90 });
  const [completedCrop, setCompletedCrop] = useState(null);
  const [showCropModal, setShowCropModal] = useState(false);
  const imgRef = useRef(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  const [interestInput, setInterestInput] = useState("");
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
      const maxSize = 15 * 1024 * 1024;
      if (file.size > maxSize) {
        toast.error("File size must be less than 15MB");
        return;
      }

      if (!file.type.startsWith("image/")) {
        toast.error("Please upload an image file");
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setImageSrc(reader.result);
        setShowCropModal(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const getCroppedImg = async () => {
    if (!completedCrop || !imgRef.current) return;

    const image = imgRef.current;
    const canvas = document.createElement("canvas");
    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;

    canvas.width = completedCrop.width;
    canvas.height = completedCrop.height;
    const ctx = canvas.getContext("2d");

    ctx.drawImage(
      image,
      completedCrop.x * scaleX,
      completedCrop.y * scaleY,
      completedCrop.width * scaleX,
      completedCrop.height * scaleY,
      0,
      0,
      completedCrop.width,
      completedCrop.height
    );

    return new Promise((resolve) => {
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            toast.error("Canvas is empty");
            return;
          }
          blob.name = "cropped-image.jpg";
          const fileUrl = URL.createObjectURL(blob);
          resolve({ blob, url: fileUrl });
        },
        "image/jpeg",
        0.95
      );
    });
  };

  const handleCropComplete = async () => {
    const result = await getCroppedImg();
    if (result) {
      setPreviewUrl(result.url);
      setFormData({
        ...formData,
        profilePic: result.blob,
      });
      setShowCropModal(false);
    }
  };

  const addInterest = () => {
    if (interestInput.trim() && formData.interests.length < 5) {
      setFormData({
        ...formData,
        interests: [...formData.interests, interestInput.trim()],
      });
      setInterestInput("");
    } else if (formData.interests.length >= 5) {
      toast.info("Maximum 5 interests allowed");
    }
  };

  const removeInterest = (index) => {
    setFormData({
      ...formData,
      interests: formData.interests.filter((_, i) => i !== index),
    });
  };

  const handleSubmit = async () => {
    const {
      username,
      fullName,
      email,
      password,
      bio,
      location,
      interests,
      profilePic,
    } = formData;

    if (!email || !password || (!isLogin && (!username || !fullName))) {
      toast.error("Please fill all required fields");
      return;
    }

    setIsLoading(true);
    dispatch(setLoading(true));

    try {
      let response;

      if (isLogin) {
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
        const fd = new FormData();
        fd.append("username", username);
        fd.append("fullName", fullName);
        fd.append("email", email);
        fd.append("password", password);
        if (bio) fd.append("bio", bio);
        if (location) fd.append("location", location);
        if (interests.length > 0)
          fd.append("interests", JSON.stringify(interests));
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
      bio: "",
      location: "",
      interests: [],
      profilePic: null,
    });
    setPreviewUrl(null);
  };

  return (
    <>
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600;700;800&family=Montserrat:wght@300;400;500;600;700;800&display=swap');
        `}
      </style>

      <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-8 relative overflow-hidden">
        <Lightning hue={0} speed={0.5} intensity={1} size={3} />
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute w-96 h-96 bg-red-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse top-0 left-0"></div>
          <div className="absolute w-96 h-96 bg-rose-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse bottom-0 right-0"></div>
        </div>

        <div className="relative w-full max-w-5xl">
          <div className="grid lg:grid-cols-2 gap-8 items-center">
            {/* Left Side - Branding */}
            <div className="hidden lg:block text-center lg:text-left">
              <div className="inline-flex items-center gap-3 mb-6">
                <div className="w-14 h-14 bg-gradient-to-br from-red-600 to-rose-600 rounded-xl flex items-center justify-center shadow-lg shadow-red-600/50">
                  <Film className="w-8 h-8 text-white" />
                </div>
                <h1 className="text-5xl font-cinzel font-bold bg-gradient-to-r from-red-500 via-rose-500 to-red-600 bg-clip-text text-transparent">
                  CineVault
                </h1>
              </div>
              <p className="text-2xl text-gray-300 font-montserrat mb-4">
                Your Personal Cinema Companion
              </p>
              <p className="text-gray-400 font-montserrat leading-relaxed">
                Track movies, connect with cinephiles, and discover your next
                favorite film.
              </p>
            </div>

            {/* Right Side - Form */}
            <div className="bg-gradient-to-br from-gray-900/95 to-black/95 backdrop-blur-xl rounded-3xl shadow-2xl p-6 sm:p-8 border border-white/10">
              {/* Mobile Branding */}
              <div className="lg:hidden text-center mb-6">
                <div className="inline-flex items-center gap-2 mb-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-red-600 to-rose-600 rounded-lg flex items-center justify-center">
                    <Film className="w-6 h-6 text-white" />
                  </div>
                  <h1 className="text-3xl font-cinzel font-bold bg-gradient-to-r from-red-500 to-rose-500 bg-clip-text text-transparent">
                    CineVault
                  </h1>
                </div>
              </div>

              <div className="mb-6">
                <h2 className="text-2xl sm:text-3xl font-cinzel font-bold text-white mb-2">
                  {isLogin ? "Welcome Back" : "Join the Cinema"}
                </h2>
                <p className="text-gray-400 font-montserrat text-sm">
                  {isLogin
                    ? "Continue your movie journey"
                    : "Create your cinematic profile"}
                </p>
              </div>

              <div className="space-y-4 max-h-[55vh] overflow-y-auto pr-2 custom-scrollbar">
                {!isLogin && (
                  <>
                    {/* Profile Picture Upload - Improved */}
                    <div className="flex flex-col items-center mb-4">
                      <input
                        type="file"
                        accept="image/*"
                        id="profilePicInput"
                        onChange={handleFileChange}
                        className="hidden"
                      />

                      {previewUrl ? (
                        <div className="relative group">
                          <img
                            src={previewUrl}
                            alt="Profile"
                            className="w-28 h-28 rounded-full object-cover border-4 border-red-600/50 shadow-lg shadow-red-600/30"
                          />
                          <div className="absolute inset-0 bg-black/60 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <label
                              htmlFor="profilePicInput"
                              className="cursor-pointer text-white text-sm font-montserrat"
                            >
                              Change
                            </label>
                          </div>
                          <button
                            onClick={() => {
                              setPreviewUrl(null);
                              setFormData({ ...formData, profilePic: null });
                            }}
                            className="absolute -top-1 -right-1 bg-red-600 text-white rounded-full p-1.5 hover:bg-red-700 transition-colors shadow-lg"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <label
                          htmlFor="profilePicInput"
                          className="group cursor-pointer flex flex-col items-center"
                        >
                          <div className="w-28 h-28 rounded-full bg-gradient-to-br from-gray-800 to-gray-900 border-2 border-dashed border-gray-700 group-hover:border-red-600 flex flex-col items-center justify-center transition-all group-hover:shadow-lg group-hover:shadow-red-600/30">
                            <Upload className="w-8 h-8 text-gray-500 group-hover:text-red-500 transition-colors mb-1" />
                            <span className="text-xs text-gray-500 group-hover:text-red-500 transition-colors font-montserrat">
                              Upload Photo
                            </span>
                          </div>
                          <p className="text-gray-500 text-xs mt-2 font-montserrat">
                            Max 15MB
                          </p>
                        </label>
                      )}
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3">
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input
                          type="text"
                          name="username"
                          value={formData.username}
                          onChange={handleChange}
                          placeholder="Username *"
                          className="w-full pl-10 pr-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-transparent transition-all font-montserrat"
                        />
                      </div>

                      <div className="relative">
                        <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input
                          type="text"
                          name="fullName"
                          value={formData.fullName}
                          onChange={handleChange}
                          placeholder="Full Name *"
                          className="w-full pl-10 pr-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-transparent transition-all font-montserrat"
                        />
                      </div>
                    </div>
                  </>
                )}

                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Email *"
                    className="w-full pl-10 pr-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-transparent transition-all font-montserrat"
                  />
                </div>

                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Password *"
                    className="w-full pl-10 pr-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-transparent transition-all font-montserrat"
                  />
                </div>

                {!isLogin && (
                  <>
                    <div className="relative">
                      <textarea
                        name="bio"
                        value={formData.bio}
                        onChange={handleChange}
                        placeholder="Your bio"
                        rows="2"
                        className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-transparent transition-all resize-none font-montserrat"
                      />
                    </div>

                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <input
                        type="text"
                        name="location"
                        value={formData.location}
                        onChange={handleChange}
                        placeholder="Location"
                        className="w-full pl-10 pr-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-transparent transition-all font-montserrat"
                      />
                    </div>

                    <div>
                      <label className="text-gray-400 text-xs mb-1.5 block font-montserrat">
                        Interests (max 5)
                      </label>
                      <div className="flex gap-2 mb-2">
                        <div className="relative flex-1">
                          <Tag className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                          <input
                            type="text"
                            value={interestInput}
                            onChange={(e) => setInterestInput(e.target.value)}
                            onKeyPress={(e) =>
                              e.key === "Enter" &&
                              (e.preventDefault(), addInterest())
                            }
                            placeholder="Add interest"
                            className="w-full pl-10 pr-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-transparent transition-all font-montserrat"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={addInterest}
                          className="px-3 py-2 bg-red-600 text-white text-sm rounded-xl hover:bg-red-700 transition-colors font-montserrat"
                        >
                          Add
                        </button>
                      </div>
                      {formData.interests.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {formData.interests.map((interest, index) => (
                            <span
                              key={index}
                              className="inline-flex items-center gap-1 px-2.5 py-1 bg-red-600/30 border border-red-600/50 text-red-300 rounded-full text-xs font-montserrat"
                            >
                              {interest}
                              <button
                                onClick={() => removeInterest(index)}
                                className="hover:text-white transition-colors"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>

              <button
                onClick={handleSubmit}
                disabled={isLoading}
                className="w-full mt-6 py-3 bg-gradient-to-r from-red-600 to-rose-600 text-white font-bold rounded-xl hover:from-red-700 hover:to-rose-700 focus:outline-none focus:ring-2 focus:ring-red-600 transition-all shadow-lg hover:shadow-red-600/50 disabled:opacity-50 disabled:cursor-not-allowed font-montserrat"
              >
                {isLoading
                  ? "Loading..."
                  : isLogin
                  ? "Sign In"
                  : "Create Account"}
              </button>

              <div className="mt-4 text-center text-sm text-gray-400 font-montserrat">
                {isLogin
                  ? "Don't have an account? "
                  : "Already have an account? "}
                <button
                  onClick={toggleMode}
                  className="text-red-500 hover:text-red-400 font-semibold transition-colors"
                >
                  {isLogin ? "Sign Up" : "Sign In"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Image Crop Modal */}
      {showCropModal && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 rounded-2xl p-6 max-w-2xl w-full border border-white/10">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-cinzel font-bold text-white">
                Crop Your Photo
              </h3>
              <button
                onClick={() => setShowCropModal(false)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="mb-4 max-h-[60vh] overflow-auto">
              <ReactCrop
                crop={crop}
                onChange={(c) => setCrop(c)}
                onComplete={(c) => setCompletedCrop(c)}
                aspect={1}
                circularCrop
              >
                <img
                  ref={imgRef}
                  src={imageSrc}
                  alt="Crop preview"
                  className="max-w-full"
                />
              </ReactCrop>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowCropModal(false)}
                className="flex-1 py-3 bg-gray-700 text-white rounded-xl hover:bg-gray-600 transition-colors font-montserrat"
              >
                Cancel
              </button>
              <button
                onClick={handleCropComplete}
                className="flex-1 py-3 bg-gradient-to-r from-red-600 to-rose-600 text-white rounded-xl hover:from-red-700 hover:to-rose-700 transition-colors font-montserrat flex items-center justify-center gap-2"
              >
                <Check className="w-5 h-5" />
                Apply Crop
              </button>
            </div>
          </div>
        </div>
      )}

      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        theme="dark"
      />

      <style jsx>{`
        .font-cinzel {
          font-family: "Cinzel", serif;
        }
        .font-montserrat {
          font-family: "Montserrat", sans-serif;
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(220, 38, 38, 0.5);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(220, 38, 38, 0.7);
        }
      `}</style>
    </>
  );
};

export default Auth;
