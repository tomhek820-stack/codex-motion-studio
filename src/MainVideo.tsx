import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const MainVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scale = spring({ frame, fps, config: { damping: 14 } });

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at 50% 40%, #1e293b, #020617)",
        justifyContent: "center",
        alignItems: "center",
        color: "#f8fafc",
        fontFamily: "sans-serif",
      }}
    >
      <h1 style={{ fontSize: 72, transform: `scale(${scale})` }}>
        Codex Motion Studio
      </h1>
    </AbsoluteFill>
  );
};
