import React, { createContext, useState, useEffect, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Colors, ColorScheme } from "@/constants/theme";

type ThemeMode = "light" | "dark" | "system";

interface ThemeContextType {
  themeMode: ThemeMode;
  theme: typeof Colors.light;
  setThemeMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  isDark: boolean;
}

export const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [themeMode, setThemeModeState] = useState<ThemeMode>("system");
  const [systemColorScheme, setSystemColorScheme] = useState<ColorScheme>("light");

  // Load saved theme on mount
  useEffect(() => {
    loadSavedTheme();
  }, []);

  // Listen to system color scheme changes
  useEffect(() => {
    const listener = (scheme: ColorScheme) => {
      setSystemColorScheme(scheme);
    };

    // Simple listener setup - in real app, use useColorScheme hook
    // This is a simplified version
    const checkSystemTheme = () => {
      // Default to light if can't detect
      setSystemColorScheme("light");
    };

    checkSystemTheme();
  }, []);

  const loadSavedTheme = async () => {
    try {
      const saved = await AsyncStorage.getItem("themeMode");
      if (saved && ["light", "dark", "system"].includes(saved)) {
        setThemeModeState(saved as ThemeMode);
      }
    } catch (error) {
      console.log("Error loading theme:", error);
    }
  };

  const setThemeMode = async (mode: ThemeMode) => {
    try {
      setThemeModeState(mode);
      await AsyncStorage.setItem("themeMode", mode);
    } catch (error) {
      console.log("Error saving theme:", error);
    }
  };

  const toggleTheme = () => {
    const currentTheme = themeMode === "system"
      ? systemColorScheme
      : themeMode;

    const newTheme = currentTheme === "dark" ? "light" : "dark";
    setThemeMode(newTheme);
  };

  // Determine actual theme based on mode
  const isDark = themeMode === "system"
    ? systemColorScheme === "dark"
    : themeMode === "dark";

  const theme = isDark ? Colors.dark : Colors.light;

  return (
    <ThemeContext.Provider
      value={{
        themeMode,
        theme,
        setThemeMode,
        toggleTheme,
        isDark,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

// Custom hook to use theme
export function useTheme() {
  const context = React.useContext(ThemeContext);
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
