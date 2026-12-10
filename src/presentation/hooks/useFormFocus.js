import {useEffect, useRef} from "react";
import {findNodeHandle} from "react-native";

// Arahkan form ke isian salah pertama setelah validasi.
export function useFormFocus(order = []) {
  const scrollRef = useRef(null);
  const fields = useRef({});
  const timer = useRef(null);

  useEffect(() => {
    return () => clearTimeout(timer.current);
  }, []);

  // Simpan ref sesuai urutan isian di layar.
  function fieldRef(key) {
    return node => {
      fields.current[key] = node;
    };
  }

  // Tunggu pesan salah dan keyboard selesai mengubah layout.
  function revealErrors(errors) {
    clearTimeout(timer.current);
    let keys = order;
    if (keys.length === 0) {
      keys = Object.keys(fields.current);
    }
    for (const key of keys) {
      const field = fields.current[key];
      if (!errors[key] || !field) {
        continue;
      }
      timer.current = setTimeout(() => {
        if (typeof field.focus === "function") {
          field.focus();
        }
        const scroll = scrollRef.current;
        const handle = findNodeHandle(fields.current[key]);
        if (
          scroll &&
          handle &&
          typeof scroll.scrollResponderScrollNativeHandleToKeyboard ===
            "function"
        ) {
          scroll.scrollResponderScrollNativeHandleToKeyboard(handle, 16, true);
        }
      }, 300);
      break;
    }
  }

  return {scrollRef: scrollRef, fieldRef: fieldRef, revealErrors: revealErrors};
}
