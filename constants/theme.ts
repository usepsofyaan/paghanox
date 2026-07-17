import { Platform } from "react-native";

// ─── Brand Colors - Blue-Purple & Gold Theme ─────────────────────────────────

const brand = {
  // Primary Blue-Purple
  blue: "#6366F1",
  blueLight: "#818CF8",
  blueMuted: "#E0E7FF",

  // Gold Accent
  gold: "#EAB308",
  goldLight: "#FDE047",
  goldMuted: "#FEF9C3",
  goldDark: "#CA8A04",

  // Legacy colors (kept for compatibility)
  violet: "#6366F1",
  violetMuted: "#6366F120",
  teal: "#00c896",
  coral: "#ff6b35",
  rose: "#ff4d6d",
};

// ─── Color Tokens ────────────────────────────────────────────────────────────

export const Colors = {
  light: {
    // text
    text: "#11181c",
    textSecondary: "#687076",
    textMuted: "#9ba1a6",

    // surface
    background: "#ffffff",
    backgroundSecondary: "#f5f6fa",
    backgroundTertiary: "#eceef2",

    // tab bar
    tabBarBackground: "#ffffff",
    tabBarBorder: "#e8eaed",

    // accent
    tint: brand.blue,
    tintMuted: brand.blueMuted,
    icon: "#687076",
    tabIconDefault: "#4a5068",
    tabIconSelected: brand.blue,

    // semantic
    success: "#00c896",
    warning: brand.gold,
    danger: brand.rose,
    info: brand.blue,

    // misc
    border: "#e8eaed",
    borderSubtle: "#f0f2f5",
    shadow: "#1a1a2e",
  },

  dark: {
    // text
    text: "#f0f2ff",
    textSecondary: "#8b92a9",
    textMuted: "#4a5068",

    // surface
    background: "#0f1117",
    backgroundSecondary: "#1a1d2b",
    backgroundTertiary: "#13151f",

    // tab bar
    tabBarBackground: "#13151f",
    tabBarBorder: "#1e2130",

    // accent
    tint: brand.blue,
    tintMuted: brand.blueMuted,
    icon: "#8b92a9",
    tabIconDefault: "#4a5068",
    tabIconSelected: brand.blue,

    // semantic
    success: "#00c896",
    warning: brand.gold,
    danger: brand.rose,
    info: brand.blue,

    // misc
    border: "#1e2130",
    borderSubtle: "#161823",
    shadow: "#000000",
  },
};

// ─── Typography ──────────────────────────────────────────────────────────────

export const Fonts = Platform.select({
  ios: {
    sans: "system-ui",
    serif: "ui-serif",
    rounded: "ui-rounded",
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Courier New', monospace",
  },
});

export const FontSize = {
  xs: 10,
  sm: 12,
  base: 14,
  md: 16,
  lg: 18,
  xl: 20,
  "2xl": 24,
  "3xl": 30,
  "4xl": 36,
};

export const FontWeight = {
  regular: "400" as const,
  medium: "500" as const,
  semibold: "600" as const,
  bold: "700" as const,
};

// ─── Spacing ─────────────────────────────────────────────────────────────────

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  "2xl": 32,
  "3xl": 40,
  "4xl": 48,
};

// ─── Border Radius ───────────────────────────────────────────────────────────

export const Radius = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 20,
  full: 9999,
};

// ─── Elevation / Shadow ──────────────────────────────────────────────────────

export const Shadow = {
  sm: {
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  md: {
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  lg: {
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 12,
  },
  tabBar: {
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 16,
  },
};

// ─── Brand re-export ─────────────────────────────────────────────────────────

export { brand };

// ─── Type Helpers ────────────────────────────────────────────────────────────

export type ColorScheme = "light" | "dark";
export type ThemeColors = typeof Colors.light;
