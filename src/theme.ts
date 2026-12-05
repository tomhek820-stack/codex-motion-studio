export const theme = {
  colors: {
    background: "#050916",
    backgroundMid: "#0b1530",
    backgroundDeep: "#040813",
    surface: "#142542",
    primary: "#258BFF",
    accent: "#00E5FF",
    violet: "#875CFF",
    text: "#F5F8FF",
    muted: "#A7B8D3",
    grid: "#42628D",
    border: "rgba(116,165,225,0.25)",
  },
  fonts: {
    arabic: "Cairo, IBM Plex Sans Arabic, sans-serif",
  },
  spring: {
    smooth: { damping: 22, stiffness: 75, mass: 0.9 },
    snappy: { damping: 15, stiffness: 135, mass: 0.7 },
  },
  easing: {
    out: "cubic-out",
    inOut: "cubic-in-out",
  },
} as const;
