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

// Ada isinya hanya di dalam frame DevMultiPreview.
export const ModalHostContext = createContext(null);

// Titipan isi dialog per frame.
export function createModalHost() {
  const entries = new Map();
  const listeners = new Set();

  // Beri tahu ModalHost bahwa isi titipan berubah.
  function notifyListeners() {
    for (const listener of listeners) {
      listener();
    }
  }

  return {
    // Titipkan atau perbarui isi dialog.
    set(id, element) {
      entries.set(id, element);
      notifyListeners();
    },
    // Ambil kembali isi dialog yang ditutup.
    remove(id) {
      if (entries.delete(id)) {
        notifyListeners();
      }
    },
    // Dengarkan perubahan.
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    // Semua isi titipan dalam bentuk [id, element].
    entries() {
      return Array.from(entries.entries());
    },
  };
}

// Gambar semua dialog yang dititipkan ke frame ini.
export function ModalHost(props) {
  const host = props.host;
  // Gambar ulang setiap kali isi titipan berubah.
  const [, forceRender] = useReducer(count => count + 1, 0);

  useEffect(() => {
    return host.subscribe(forceRender);
  }, [host]);

  return host
    .entries()
    .map(entry => <React.Fragment key={entry[0]}>{entry[1]}</React.Fragment>);
}

// Dialog dengan props yang sama seperti Modal React Native.
function AppModal(props) {
  const {transparent, onShow, onRequestClose, children, ...rest} = props;
  let visible = props.visible;
  if (visible === undefined) {
    visible = true;
  }
  const host = useContext(ModalHostContext);
  const id = useId();
  const shown = useRef(false);

  // Perbarui titipan setiap digambar.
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
        if (onShow) {
          onShow();
        }
      }
    } else {
      host.remove(id);
      shown.current = false;
    }
  });

  // Ambil kembali titipan saat AppModal hilang dari layar.
  useEffect(() => {
    return () => {
      if (host) {
        host.remove(id);
      }
    };
  }, [host, id]);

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
}

const styles = StyleSheet.create({
  // Tetap di atas kartu di Android.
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
