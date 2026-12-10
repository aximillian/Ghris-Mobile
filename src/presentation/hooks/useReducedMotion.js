import {useEffect, useState} from "react";
import {AccessibilityInfo} from "react-native";

// Ikuti pilihan pengurangan animasi di HP.
export function useReducedMotion() {
  const [reduced, setReduced] = useState(true);

  useEffect(() => {
    let active = true;
    const subscription = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      setReduced,
    );

    async function loadPreference() {
      try {
        const enabled = await AccessibilityInfo.isReduceMotionEnabled();
        if (active) {
          setReduced(enabled);
        }
      } catch (error) {
        // Tetap tanpa animasi kalau pengaturan gagal dibaca.
      }
    }

    loadPreference();
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  return reduced;
}
