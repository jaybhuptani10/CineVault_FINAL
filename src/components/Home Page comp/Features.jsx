import React from "react";
import PixelTransition from "../component/PixelTransition";

const Features = () => {
  const features = [
    { front: "Track Movies", back: "Add to Watchlist & Watched List" },
    { front: "Rate & Review", back: "Share Your Thoughts" },
    { front: "Get Stats", back: "Track Your Progress" },
    { front: "Get Recommendations", back: "Based on Your Taste" },
    { front: "See What Friends Watch", back: "Discover Together" },
    { front: "Host Movie Shows", back: "For Movie Fans" },
  ];

  return (
    <div className="max-w-7xl mx-auto flex flex-wrap justify-center gap-8">
      {features.map((feat, index) => (
        <PixelTransition
          key={index}
          firstContent={
            <div
              style={{
                width: "100%",
                cursor: "pointer",
                height: "100%",
                display: "grid",
                placeItems: "center",
                backgroundColor: "#111",
                padding: "10px",
              }}
            >
              <p
                style={{
                  fontWeight: 900,
                  fontSize: "2rem",
                  color: "#ffffff",
                  textAlign: "center",
                  lineHeight: "1.2",
                }}
              >
                {feat.front}
              </p>
            </div>
          }
          secondContent={
            <div
              style={{
                width: "100%",
                height: "100%",
                display: "grid",
                placeItems: "center",
                backgroundColor: "#111",
                padding: "10px",
              }}
            >
              <p
                style={{
                  fontWeight: 900,
                  fontSize: "2rem",
                  color: "#ffffff",
                  textAlign: "center",
                  lineHeight: "1.2",
                }}
              >
                {feat.back}
              </p>
            </div>
          }
          gridSize={12}
          pixelColor="#ffffff"
          animationStepDuration={0.4}
          className="custom-pixel-card"
        />
      ))}
    </div>
  );
};

export default Features;
