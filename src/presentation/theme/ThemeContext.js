import React, {createContext, useContext, useEffect, useState} from "react";
import {useColorScheme} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {Logger} from "../../infrastructure/logger/Logger";
import {STORAGE_KEYS} from "../../shared/constants/AppConstants";

const ThemeContext = createContext({
  mode: "light",
  preference: "system",
  setPreference: () => {},
});

// Pilihan tema yang boleh disimpan.
const PREFERENCES = ["system", "light", "dark"];

// Pembungkus aplikasi yang memberi mode tema aktif.
export function ThemeProvider(props) {
  const systemScheme = useColorScheme();
  const [preference, setPreferenceState] = useState("system");

  // Baca pilihan tema yang tersimpan saat app dibuka.
  useEffect(() => {
    async function loadPreference() {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEYS.THEME_PREFERENCE);
        if (PREFERENCES.includes(saved)) {
          setPreferenceState(saved);
        }
      } catch (error) {
        Logger.warn("Failed to read theme preference:", error);
      }
    }
    loadPreference();
  }, []);

  // Ganti tema lalu simpan pilihannya.
  async function setPreference(next) {
    setPreferenceState(next);
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.THEME_PREFERENCE, next);
    } catch (error) {
      Logger.warn("Failed to save theme preference:", error);
    }
  }

  let mode = preference;
  if (preference === "system") {
    mode = "light";
    if (systemScheme === "dark") {
      mode = "dark";
    }
  }

  return (
    <ThemeContext.Provider
      value={{
        mode: mode,
        preference: preference,
        setPreference: setPreference,
      }}>
      {props.children}
    </ThemeContext.Provider>
  );
}

// Baca mode tema yang sedang dipakai.
export function useThemeMode() {
  return useContext(ThemeContext);
}
