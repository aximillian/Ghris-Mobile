import React, {
  createContext,
  useContext,
  useEffect,
  useId,
  useReducer,
  useRef,
} from "react";
import {Modal, View, StyleSheet} from "react-native";
import {COLORS} from "../../theme/colors";

/**
 * AppModal — pengganti Modal React Native dengan API yang sama.
 *
 * Normalnya merender Modal asli. Di dalam frame DevMultiPreview (ada
 * ModalHostContext), isinya dipindah ke ModalHost milik frame dan dirender
 * sebagai View absolute: Modal native selalu tampil di window sendiri, jadi
 * dialog dari satu frame akan menutup layar penuh dan tidak ikut diskala.
 * Semua dialog/sheet di aplikasi wajib memakai AppModal, bukan Modal.
 */
export const ModalHostContext = createContext(null);

// Registry kecil: AppModal mendaftarkan isi, ModalHost merendernya. State
// sengaja di luar React agar update dari AppModal tidak me-render ulang
// leluhurnya (hanya ModalHost yang berlangganan).
export function createModalHost() {
  const entries = new Map();
  const listeners = new Set();
  const emit = () => listeners.forEach(listener => listener());
  return {
    set(id, element) {
      entries.set(id, element);
      emit();
    },
    remove(id) {
      if (entries.delete(id)) {
        emit();
      }
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    entries: () => [...entries.entries()],
  };
}

export function ModalHost({host}) {
  const [, rerender] = useReducer(x => x + 1, 0);
  useEffect(() => host.subscribe(rerender), [host]);
  return host
    .entries()
    .map(([id, element]) => (
      <React.Fragment key={id}>{element}</React.Fragment>
    ));
}

const AppModal = ({
  visible = true,
  transparent,
  onShow,
  onRequestClose,
  children,
  ...rest
}) => {
  const host = useContext(ModalHostContext);
  const id = useId();
  const shown = useRef(false);

  // Tanpa deps: isi di host ikut diperbarui setiap kali AppModal render.
  useEffect(() => {
    if (!host) {
      return;
    }
    if (visible) {
      host.set(
        id,
        <View
          style={[
            styles.embedded,
            !transparent && {backgroundColor: COLORS.backgroundCard},
          ]}>
          {children}
        </View>,
      );
      if (!shown.current) {
        shown.current = true;
        onShow && onShow();
      }
    } else {
      host.remove(id);
      shown.current = false;
    }
  });

  useEffect(() => () => host && host.remove(id), [host, id]);

  if (host) {
    return null;
  }
  return (
    <Modal
      visible={visible}
      transparent={transparent}
      onShow={onShow}
      onRequestClose={onRequestClose}
      {...rest}>
      {children}
    </Modal>
  );
};

const styles = StyleSheet.create({
  // Ditulis eksplisit (bukan absoluteFillObject). elevation/zIndex tinggi
  // supaya tetap di atas kartu ber-elevation di Android.
  embedded: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 1000,
    elevation: 1000,
  },
});

export default AppModal;
