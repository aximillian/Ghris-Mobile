import React, {createContext, useContext} from "react";

const ThemeContext = createContext({
  mode: "light",
});

// Pembungkus aplikasi yang selalu memberi mode "light".
export function ThemeProvider(props) {
  return (
    <ThemeContext.Provider value={{mode: "light"}}>
      {props.children}
    </ThemeContext.Provider>
  );
}

// Baca mode tema yang sedang dipakai.
export function useThemeMode() {
  return useContext(ThemeContext);
}
