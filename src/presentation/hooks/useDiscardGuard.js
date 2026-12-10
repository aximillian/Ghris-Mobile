import {useEffect, useRef} from "react";
import {useNavigation} from "@react-navigation/native";

// Jaga form dari keluar tanpa simpan.
export function useDiscardGuard(hasChanges, show, message) {
  const navigation = useNavigation();
  const allowedRef = useRef(false);

  // Tahan perpindahan layar.
  useEffect(() => {
    const unsubscribe = navigation.addListener("beforeRemove", event => {
      if (!hasChanges || allowedRef.current) {
        return;
      }
      // Reset menandai alur selesai (daftar selesai, sesi habis).
      if (event.data.action.type === "RESET") {
        return;
      }
      event.preventDefault();
      show({
        type: "confirm",
        variant: "warning",
        title: "Discard changes?",
        message: message,
        confirmText: "Discard",
        cancelText: "Keep editing",
        confirmVariant: "destructive",
        onConfirm: () => navigation.dispatch(event.data.action),
      });
    });
    return unsubscribe;
  }, [navigation, hasChanges, show, message]);

  // Izinkan keluar tanpa bertanya.
  function allowLeave() {
    allowedRef.current = true;
  }

  return allowLeave;
}
