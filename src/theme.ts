export const theme = {
  colors: {
    background: "#070B15",
    surface: "#14223A",
    primary: "#527BFF",
    accent: "#39D9D0",
    text: "#F5F8FF",
    muted: "#AAB8D0",
    grid: "#7E9BCB",
    warning: "#FFB45C",
    warningSurface: "#3B291D",
    backgroundMid: "#101A31",
    backgroundDeep: "#080D1A",
    surfaceStart: "#22324E",
    surfaceEnd: "#0C1527",
    dashboardStart: "#182741",
    dashboardEnd: "#0A1222",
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
