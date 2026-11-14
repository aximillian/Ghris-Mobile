// Tanya "Discard changes?" sebelum keluar dari form yang sudah diisi, termasuk lewat tombol back Android.
import {useEffect, useRef} from "react";
import {useNavigation} from "@react-navigation/native";

// hasChanges: form sudah diubah. show dari useDialog layar pemanggil. message: apa yang hilang kalau keluar.
// Hasilnya fungsi allowLeave(), dipanggil sebelum keluar karena berhasil (misalnya setelah tersimpan) supaya tidak ditanya.
export const useDiscardGuard = (hasChanges, show, message) => {
  const navigation = useNavigation();
  const allowedRef = useRef(false);

  useEffect(() => {
    const unsubscribe = navigation.addListener("beforeRemove", event => {
      if (!hasChanges || allowedRef.current) {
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

  function allowLeave() {
    allowedRef.current = true;
  }

  return allowLeave;
};
