import React from "react";

const GRADIENTS = [
  "from-red-500 to-orange-400",
  "from-fuchsia-500 to-rose-500",
  "from-sky-500 to-indigo-500",
  "from-emerald-500 to-teal-500",
  "from-amber-500 to-orange-600",
  "from-violet-500 to-purple-600",
];

/** Profile photo, or a coloured initial that stays the same for each person. */
const Avatar = ({ user, size = "h-9 w-9", textSize = "text-sm", className = "" }) => {
  const name = user?.fullName || user?.username || "?";
  if (user?.profilePic) {
    return (
      <img
        src={user.profilePic}
        alt={name}
        loading="lazy"
        className={`${size} shrink-0 rounded-full object-cover ring-2 ring-white/10 ${className}`}
      />
    );
  }
  const seed = [...(user?.userId || name)].reduce((n, c) => n + c.charCodeAt(0), 0);
  return (
    <span
      aria-label={name}
      className={`${size} ${textSize} flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${
        GRADIENTS[seed % GRADIENTS.length]
      } font-bold text-white ring-2 ring-white/10 ${className}`}
    >
      {name[0].toUpperCase()}
    </span>
  );
};

export default Avatar;
