import { createContext, useContext, useEffect, useState } from "react";
import { useActiveTheme } from "@/hooks/useActiveTheme";

type Theme = "dark" | "light" | "system";

type ThemeProviderProps = {
  children: React.ReactNode;
  defaultTheme?: Theme;
  storageKey?: string;
};

type ThemeProviderState = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  resellerTheme: ResellerThemeConfig | null;
  setResellerTheme: (theme: ResellerThemeConfig | null) => void;
};

interface ResellerThemeConfig {
  primary_color: string;
  welcome_message?: string;
  bot_description?: string;
  logo_url?: string;
}

const initialState: ThemeProviderState = {
  theme: "system",
  setTheme: () => null,
  resellerTheme: null,
  setResellerTheme: () => null,
};

const ThemeProviderContext = createContext<ThemeProviderState>(initialState);

// Helper to convert hex to HSL
const hexToHSL = (hex: string): string => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return '0 0% 0%';
  
  let r = parseInt(result[1], 16) / 255;
  let g = parseInt(result[2], 16) / 255;
  let b = parseInt(result[3], 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }

  return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
};

// Helper to generate color variations from a primary color
const generateColorVariations = (primaryHex: string) => {
  const hsl = hexToHSL(primaryHex);
  const [h, s, l] = hsl.split(' ').map((v, i) => {
    if (i === 0) return parseInt(v);
    return parseInt(v.replace('%', ''));
  });

  return {
    primary: hsl,
    primaryForeground: l > 50 ? '0 0% 0%' : '0 0% 100%',
    accent: `${h} ${Math.max(s - 10, 0)}% ${Math.min(l + 10, 90)}%`,
    accentForeground: l > 50 ? '0 0% 0%' : '0 0% 100%',
  };
};

export function ThemeProvider({
  children,
  defaultTheme = "dark",
  storageKey = "chip-facil-theme",
  ...props
}: ThemeProviderProps) {
  const [theme] = useState<Theme>("dark");
  const [resellerTheme, setResellerTheme] = useState<ResellerThemeConfig | null>(null);
  const { activeTheme, isLoading } = useActiveTheme();

  // Apply reseller theme when set
  useEffect(() => {
    if (!resellerTheme?.primary_color) return;

    const root = window.document.documentElement;
    
    try {
      const colors = generateColorVariations(resellerTheme.primary_color);
      
      // Apply reseller's primary color
      root.style.setProperty("--primary", colors.primary);
      root.style.setProperty("--primary-foreground", colors.primaryForeground);
      root.style.setProperty("--accent", colors.accent);
      root.style.setProperty("--accent-foreground", colors.accentForeground);
      
      console.log('Applied reseller theme:', resellerTheme.primary_color);
    } catch (error) {
      console.warn('Error applying reseller theme:', error);
    }
  }, [resellerTheme]);

  useEffect(() => {
    // Skip base theme application if reseller theme is active
    if (resellerTheme) return;

    const root = window.document.documentElement;

    const resetThemeVariables = () => {
      const vars = [
        "--background",
        "--card",
        "--foreground",
        "--card-foreground",
        "--primary",
        "--accent",
        "--primary-foreground",
        "--accent-foreground",
        "--secondary",
        "--muted",
      ];
      vars.forEach((v) => root.style.removeProperty(v));
    };

    // Always reset and apply dark mode first to prevent flashing
    root.classList.remove("light", "dark");
    root.classList.add("dark");
    resetThemeVariables();

    // If still loading or no theme data, keep defaults
    if (isLoading || !activeTheme) {
      return;
    }

    // If the active theme is the original site, just use the default CSS tokens
    if (activeTheme.theme_name === "Original") {
      return;
    }

    try {
      // Apply custom theme from database
      const colors = activeTheme.theme_data;
      
      // Validate theme data
      if (!colors || !colors.bg_color || !colors.text_color) {
        console.warn('Invalid theme data, using defaults');
        return;
      }

      root.classList.remove("light", "dark");
      root.classList.add(colors.colorScheme || "dark");

      // Apply colors as CSS variables (convert hex to HSL)
      root.style.setProperty("--background", hexToHSL(colors.bg_color));
      root.style.setProperty("--card", hexToHSL(colors.secondary_bg_color));
      root.style.setProperty("--foreground", hexToHSL(colors.text_color));
      root.style.setProperty("--card-foreground", hexToHSL(colors.text_color));
      root.style.setProperty("--primary", hexToHSL(colors.button_color));
      root.style.setProperty("--accent", hexToHSL(colors.button_color));
      root.style.setProperty("--primary-foreground", hexToHSL(colors.button_text_color));
      root.style.setProperty("--accent-foreground", hexToHSL(colors.button_text_color));

      // Keep other colors from the original theme
      root.style.setProperty("--secondary", hexToHSL(colors.secondary_bg_color));
      root.style.setProperty("--muted", hexToHSL(colors.secondary_bg_color));
    } catch (error) {
      console.warn('Error applying theme, using defaults:', error);
      resetThemeVariables();
    }
  }, [activeTheme, isLoading, resellerTheme]);

  const value = {
    theme,
    setTheme: () => null,
    resellerTheme,
    setResellerTheme,
  };

  return (
    <ThemeProviderContext.Provider {...props} value={value}>
      {children}
    </ThemeProviderContext.Provider>
  );
}

export const useTheme = () => {
  const context = useContext(ThemeProviderContext);

  if (context === undefined)
    throw new Error("useTheme must be used within a ThemeProvider");

  return context;
}
