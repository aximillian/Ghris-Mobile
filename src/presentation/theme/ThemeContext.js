import React, {createContext, useContext} from "react";

const ThemeContext = createContext({
  mode: "light",
});

// GHRIS mobile pakai tema terang (putih-biru) secara permanen — tidak
// mengikuti Appearance sistem dan tidak ada lagi toggle dark mode. Provider
// tetap dipertahankan (bukan dihapus total) supaya useAppTheme()/useThemeMode()
// yang sudah dipakai di banyak screen tidak perlu di-refactor satu-satu.
export const ThemeProvider = ({children}) => (
  <ThemeContext.Provider value={{mode: "light"}}>
    {children}
  </ThemeContext.Provider>
);

export const useThemeMode = () => useContext(ThemeContext);
