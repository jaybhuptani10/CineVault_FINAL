import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  ArrowLeft,
  Lock,
  Globe,
  Trash2,
  Edit3,
  Film,
  X,
  Upload,
  Image as ImageIcon,
} from "lucide-react";
import Cropper from "react-easy-crop";
import {
  getListDetails,
  removeMovieFromList,
  deleteList,
  updateList,
  uploadListCover,
} from "../../services/listService";
import { toast } from "react-toastify";
import { titlePath } from "../../utils/media";

const ListDetails = () => {
  const { listId } = useParams();
  const navigate = useNavigate();
  const [list, setList] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editIsPrivate, setEditIsPrivate] = useState(false);
  const [editCoverImage, setEditCoverImage] = useState("");
  const [showCropModal, setShowCropModal] = useState(false);
  const [imageToCrop, setImageToCrop] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [uploading, setUploading] = useState(false);

  // Get user from Redux store
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    fetchListDetails();
  }, [listId]);

  const fetchListDetails = async () => {
    try {
      setLoading(true);
      const userId = user?._id || user?.userId;

      if (!userId) {
        console.error("No user ID found in token");
        toast.error("Please log in to view lists");
        navigate("/profile");
        return;
      }

      const listData = await getListDetails(userId, listId);
      setList(listData);
      setEditName(listData.name);
      setEditDescription(listData.description || "");
      setEditIsPrivate(listData.isPrivate);
      setEditCoverImage(listData.coverImage || "");
    } catch (error) {
      console.error("Error fetching list details:", error);
      toast.error("Failed to load list");
      navigate("/profile");
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveMovie = async (movieId, movieTitle) => {
    if (!window.confirm(`Remove "${movieTitle}" from this list?`)) {
      return;
    }

    try {
      await removeMovieFromList(listId, movieId);
      toast.success("Movie removed from list");
      fetchListDetails();
    } catch (error) {
      console.error("Error removing movie:", error);
      toast.error("Failed to remove movie");
    }
  };

  const handleDeleteList = async () => {
    if (!window.confirm(`Are you sure you want to delete "${list.name}"?`)) {
      return;
    }

    try {
      await deleteList(listId);
      toast.success("List deleted successfully");
      navigate("/profile");
    } catch (error) {
      console.error("Error deleting list:", error);
      toast.error("Failed to delete list");
    }
  };

  const handleUpdateList = async () => {
    if (!editName.trim()) {
      toast.error("List name is required");
      return;
    }

    try {
      await updateList(
        listId,
        editName,
        editDescription,
        editIsPrivate,
        editCoverImage
      );
      toast.success("List updated successfully");
      setShowEditModal(false);
      fetchListDetails();
    } catch (error) {
      console.error("Error updating list:", error);
      toast.error("Failed to update list");
    }
  };

  // Helper function to create image from cropped area
  const createImage = (url) =>
    new Promise((resolve, reject) => {
      const image = new Image();
      image.addEventListener("load", () => resolve(image));
      image.addEventListener("error", (error) => reject(error));
      image.setAttribute("crossOrigin", "anonymous");
      image.src = url;
    });

  const getCroppedImg = async (imageSrc, pixelCrop) => {
    const image = await createImage(imageSrc);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    canvas.width = pixelCrop.width;
    canvas.height = pixelCrop.height;

    ctx.drawImage(
      image,
      pixelCrop.x,
      pixelCrop.y,
      pixelCrop.width,
      pixelCrop.height,
      0,
      0,
      pixelCrop.width,
      pixelCrop.height
    );

    return new Promise((resolve) => {
      canvas.toBlob(
        (blob) => {
          resolve(blob);
        },
        "image/jpeg",
        0.95
      );
    });
  };

  const onCropComplete = useCallback((croppedArea, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setImageToCrop(reader.result);
        setShowCropModal(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCropSave = async () => {
    try {
      setUploading(true);
      const croppedBlob = await getCroppedImg(imageToCrop, croppedAreaPixels);
      const croppedFile = new File([croppedBlob], "cover-image.jpg", {
        type: "image/jpeg",
      });

      const result = await uploadListCover(croppedFile);
      setEditCoverImage(result.imageUrl);
      toast.success("Image uploaded successfully");
      setShowCropModal(false);
      setImageToCrop(null);
      setCrop({ x: 0, y: 0 });
      setZoom(1);
    } catch (err) {
      console.error("Upload error:", err);
      toast.error("Failed to upload image");
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveImage = () => {
    setEditCoverImage("");
    toast.info("Cover image removed");
  };

  const handleMovieClick = (movieId) => {
    navigate(titlePath(movieId));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!list) {
    return null;
  }

  // Determine cover image (custom or first movie poster)
  const displayCoverImage =
    list.coverImage ||
    (list.movies && list.movies.length > 0 ? list.movies[0].poster : null);

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <div className="relative">
        {/* Cover Image Background */}
        <div className="absolute inset-0 h-96 overflow-hidden">
          {displayCoverImage ? (
            <>
              <img
                src={displayCoverImage}
                alt={list.name}
                className="w-full h-full object-cover opacity-40 blur-sm"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/80 to-black"></div>
            </>
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-purple-900/20 to-black"></div>
          )}
        </div>

        <div className="relative max-w-7xl mx-auto px-6 lg:px-12 py-8">
          {/* Back Button */}
          <button
            onClick={() => navigate("/profile")}
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-8"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Profile
          </button>

          {/* List Details */}
          <div className="flex flex-col md:flex-row gap-8 items-start">
            {/* List Poster Card */}
            <div className="w-48 h-72 rounded-2xl overflow-hidden shadow-2xl border border-gray-800 bg-gray-900 flex-shrink-0">
              {displayCoverImage ? (
                <img
                  src={displayCoverImage}
                  alt={list.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gray-800">
                  <Film className="w-16 h-16 text-gray-700" />
                </div>
              )}
            </div>

            {/* Info */}
            <div className="flex-1 pt-4">
              <div className="flex items-center gap-3 mb-4">
                <h1 className="text-4xl md:text-5xl font-cinzel font-bold text-white">
                  {list.name}
                </h1>
                {list.isPrivate ? (
                  <div className="flex items-center gap-1 px-3 py-1 bg-purple-600/20 border border-purple-500/50 rounded-full backdrop-blur-md">
                    <Lock className="w-4 h-4 text-purple-400" />
                    <span className="text-xs text-purple-400 font-medium">
                      Private
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center gap-1 px-3 py-1 bg-blue-600/20 border border-blue-500/50 rounded-full backdrop-blur-md">
                    <Globe className="w-4 h-4 text-blue-400" />
                    <span className="text-xs text-blue-400 font-medium">
                      Public
                    </span>
                  </div>
                )}
              </div>

              {list.description && (
                <p className="text-gray-300 text-lg mb-6 max-w-3xl font-montserrat">
                  {list.description}
                </p>
              )}

              <div className="flex items-center gap-6 text-gray-400 font-montserrat text-sm mb-8">
                <div className="flex items-center gap-2">
                  <Film className="w-5 h-5" />
                  <span className="font-medium">
                    {list.movies?.length || 0}{" "}
                    {(list.movies?.length || 0) === 1 ? "movie" : "movies"}
                  </span>
                </div>
                <div>
                  Created {new Date(list.createdAt).toLocaleDateString()}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowEditModal(true)}
                  className="flex items-center gap-2 px-6 py-3 bg-white text-black hover:bg-gray-200 rounded-xl font-semibold transition-all"
                >
                  <Edit3 className="w-4 h-4" />
                  Edit List
                </button>
                <button
                  onClick={handleDeleteList}
                  className="flex items-center gap-2 px-6 py-3 bg-red-600/20 hover:bg-red-600/30 border border-red-500/50 rounded-xl font-semibold text-red-400 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Movies Grid */}
      <div className="max-w-7xl mx-auto px-6 lg:px-12 py-12">
        {(list.movies?.length || 0) === 0 ? (
          <div className="text-center py-20 bg-gray-900/30 rounded-3xl border border-gray-800/50">
            <Film className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-400 mb-2">
              No Movies Yet
            </h3>
            <p className="text-gray-500">
              Add movies to this list from movie detail pages
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
            {list.movies?.map((movie) => (
              <div
                key={movie.movieId}
                className="group relative rounded-xl overflow-hidden bg-gray-900 hover:scale-105 transition-transform duration-300 shadow-lg"
              >
                {/* Movie Poster */}
                <div
                  onClick={() => handleMovieClick(movie.movieId)}
                  className="cursor-pointer aspect-[2/3] relative overflow-hidden"
                >
                  <img
                    src={movie.poster}
                    alt={movie.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="absolute bottom-0 left-0 right-0 p-4">
                      <h3 className="text-white font-semibold text-sm line-clamp-2">
                        {movie.title}
                      </h3>
                    </div>
                  </div>
                </div>

                {/* Remove Button */}
                <button
                  onClick={() => handleRemoveMovie(movie.movieId, movie.title)}
                  className="absolute top-2 right-2 p-2 bg-red-600/90 hover:bg-red-600 rounded-lg opacity-0 group-hover:opacity-100 transition-all shadow-lg"
                  title="Remove from list"
                >
                  <X className="w-4 h-4 text-white" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-gradient-to-br from-gray-900 to-black border border-gray-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold font-cinzel">Edit List</h2>
              <button
                onClick={() => setShowEditModal(false)}
                className="p-2 hover:bg-white/10 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  List Name *
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white focus:border-purple-500 focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Description
                </label>
                <textarea
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white focus:border-purple-500 focus:outline-none resize-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Cover Image
                </label>

                {editCoverImage ? (
                  <div className="relative aspect-video w-full rounded-lg overflow-hidden border border-gray-700 group">
                    <img
                      src={editCoverImage}
                      alt="Cover Preview"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                      <label
                        className="p-3 bg-white/10 hover:bg-white/20 rounded-full cursor-pointer transition-colors text-white backdrop-blur-sm"
                        title="Change Image"
                      >
                        <Edit3 className="w-5 h-5" />
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleFileSelect}
                        />
                      </label>
                      <button
                        onClick={handleRemoveImage}
                        className="p-3 bg-red-500/20 hover:bg-red-500/40 text-red-500 rounded-full transition-colors backdrop-blur-sm"
                        title="Remove Image"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-700 rounded-lg hover:border-purple-500 hover:bg-gray-800/50 cursor-pointer transition-all group">
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <Upload className="w-8 h-8 text-gray-400 group-hover:text-purple-500 mb-2 transition-colors" />
                        <p className="text-sm text-gray-400 group-hover:text-gray-300">
                          Click to upload cover image
                        </p>
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleFileSelect}
                      />
                    </label>
                    <p className="text-xs text-gray-500 text-center">
                      Recommended size: 1920x1080 (16:9)
                    </p>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setEditIsPrivate(!editIsPrivate)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg border-2 transition-all ${
                    editIsPrivate
                      ? "bg-purple-600 border-purple-500 text-white"
                      : "bg-gray-800/50 border-gray-700 text-gray-300 hover:border-gray-600"
                  }`}
                >
                  {editIsPrivate ? (
                    <>
                      <Lock className="w-4 h-4" />
                      Private
                    </>
                  ) : (
                    <>
                      <Globe className="w-4 h-4" />
                      Public
                    </>
                  )}
                </button>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={handleUpdateList}
                  className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 px-6 py-3 rounded-lg font-semibold transition-all shadow-lg shadow-purple-900/20"
                >
                  Save Changes
                </button>
                <button
                  onClick={() => setShowEditModal(false)}
                  className="px-6 py-3 bg-gray-800 hover:bg-gray-700 rounded-lg font-semibold transition-all"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Crop Modal */}
      {showCropModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4 animate-in fade-in duration-200">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-2xl overflow-hidden flex flex-col h-[80vh]">
            <div className="p-4 border-b border-gray-800 flex items-center justify-between">
              <h3 className="text-xl font-bold font-cinzel text-white">
                Crop Image
              </h3>
              <button
                onClick={() => {
                  setShowCropModal(false);
                  setImageToCrop(null);
                }}
                className="text-gray-400 hover:text-white"
              >
                <X size={24} />
              </button>
            </div>

            <div className="relative flex-1 bg-black">
              <Cropper
                image={imageToCrop}
                crop={crop}
                zoom={zoom}
                aspect={16 / 9}
                onCropChange={setCrop}
                onCropComplete={onCropComplete}
                onZoomChange={setZoom}
              />
            </div>

            <div className="p-4 border-t border-gray-800 bg-gray-900 space-y-4">
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-400">Zoom</span>
                <input
                  type="range"
                  value={zoom}
                  min={1}
                  max={3}
                  step={0.1}
                  aria-labelledby="Zoom"
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                />
              </div>
              <div className="flex gap-3">
                <button
                  onClick={handleCropSave}
                  disabled={uploading}
                  className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 px-6 py-3 rounded-lg font-semibold transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {uploading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Processing...
                    </>
                  ) : (
                    "Save & Apply"
                  )}
                </button>
                <button
                  onClick={() => {
                    setShowCropModal(false);
                    setImageToCrop(null);
                  }}
                  disabled={uploading}
                  className="px-6 py-3 bg-gray-800 hover:bg-gray-700 rounded-lg font-semibold transition-all"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ListDetails;
