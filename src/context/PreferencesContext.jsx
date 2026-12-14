import React, { createContext, useContext, useEffect, useState } from "react";
import { dict, languages } from "../data/i18n";

export { languages };

/**
 * Preferences: dark/light theme, font-size multiplier, and language (EN/HI/MR)
 * persisted to localStorage, applied to <html> (theme class + root font-size).
 */

const LANG_KEY = "rng-lang";
const THEME_KEY = "rng-theme";
const FONT_KEY = "rng-font-scale";

const FONT_SIZES = { sm: "14px", md: "16px", lg: "18px" };

/* ------------------------------ context ------------------------------ */
const PreferencesCtx = createContext(null);

function read(key, fallback) {
  try {
    return localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}

export function PreferencesProvider({ children }) {
  const [theme, setTheme] = useState(() => read(THEME_KEY, "light"));
  const [fontScale, setFontScale] = useState(() => read(FONT_KEY, "md"));
  const [lang, setLang] = useState(() => read(LANG_KEY, "mr"));

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.style.fontSize = FONT_SIZES[fontScale] || "16px";
    localStorage.setItem(FONT_KEY, fontScale);
  }, [fontScale]);

  useEffect(() => {
    document.documentElement.lang = lang;
    localStorage.setItem(LANG_KEY, lang);
  }, [lang]);

  const t = (key) => dict[lang]?.[key] ?? dict.en[key] ?? key;

  return (
    <PreferencesCtx.Provider
      value={{
        theme,
        setTheme,
        toggleTheme: () => setTheme((x) => (x === "dark" ? "light" : "dark")),
        fontScale,
        setFontScale,
        lang,
        setLang,
        languages,
        t,
      }}
    >
      {children}
    </PreferencesCtx.Provider>
  );
}

export function usePreferences() {
  return useContext(PreferencesCtx);
}
