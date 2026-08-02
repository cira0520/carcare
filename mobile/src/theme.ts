export const colors = {
  bg: "#070A10",
  bgElevated: "#0B1220",
  surface: "#0E1420",
  surfaceRaised: "#121A28",
  border: "#243044",
  borderStrong: "#334155",
  text: "#EEF2F8",
  muted: "#93A0B4",
  accent: "#3B82F6",
  accentStrong: "#2563EB",
  accentSoft: "rgba(59, 130, 246, 0.15)",
  danger: "#E85D5D",
  success: "#34D399",
  warning: "#FBBF24",
  white: "#FFFFFF",
  overlay: "rgba(8, 12, 20, 0.72)",
};

export const spacing = {
  xs: 6,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const radii = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 22,
};

export const shadows = {
  soft: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.35,
    shadowRadius: 24,
    elevation: 8,
  },
  glow: {
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 18,
    elevation: 6,
  },
};

export const typography = {
  brand: {
    fontSize: 30,
    fontWeight: "700" as const,
    letterSpacing: -0.6,
    color: colors.text,
  },
  title: {
    fontSize: 24,
    fontWeight: "700" as const,
    letterSpacing: -0.3,
    color: colors.text,
  },
  section: {
    fontSize: 18,
    fontWeight: "600" as const,
    color: colors.text,
  },
  body: {
    fontSize: 15,
    fontWeight: "400" as const,
    color: colors.text,
  },
  meta: {
    fontSize: 13,
    fontWeight: "400" as const,
    color: colors.muted,
  },
  label: {
    fontSize: 12,
    fontWeight: "600" as const,
    letterSpacing: 1.2,
    textTransform: "uppercase" as const,
    color: colors.accent,
  },
};
