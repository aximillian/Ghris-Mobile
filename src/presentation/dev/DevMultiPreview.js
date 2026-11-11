import React, {useEffect, useMemo, useState} from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  BackHandler,
  useWindowDimensions,
} from "react-native";
import {
  SafeAreaFrameContext,
  SafeAreaInsetsContext,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {ResponsiveProvider, getLayout} from "../theme/responsive";
import {useAppTheme} from "../theme/useAppTheme";
import {TYPOGRAPHY} from "../theme/typography";
import {
  ModalHost,
  ModalHostContext,
  createModalHost,
} from "../components/common/AppModal";

/**
 * DevMultiPreview — KHUSUS DEV. Menampilkan aplikasi di beberapa ukuran layar
 * sekaligus; tiap frame punya navigasi, ukuran, safe area, dan dialog sendiri.
 * Store/storage (token, profil) tetap dipakai bersama semua frame.
 *
 * Wajib diimpor dengan `__DEV__ ? require(...).default : null` dan tidak
 * diekspor dari barrel, supaya terbuang dari bundle release.
 * Overlay sengaja View absolute, bukan Modal: Modal native adalah window
 * terpisah sehingga navigator & dialog di dalamnya tidak bisa diskala.
 */

const NO_INSETS = {top: 0, right: 0, bottom: 0, left: 0};

export const DEFAULT_PRESETS = [
  {
    key: "iphone-se",
    name: "iPhone SE",
    width: 375,
    height: 667,
    insets: {...NO_INSETS, top: 20},
  },
  {
    key: "android-small",
    name: "Android kecil",
    width: 360,
    height: 800,
    insets: {...NO_INSETS, top: 24, bottom: 16},
  },
  {
    key: "standard",
    name: "Standar",
    width: 393,
    height: 852,
    insets: {...NO_INSETS, top: 59, bottom: 34},
  },
  {
    key: "large",
    name: "Besar",
    width: 430,
    height: 932,
    insets: {...NO_INSETS, top: 59, bottom: 34},
  },
  {
    key: "tablet",
    name: "Tablet",
    width: 600,
    height: 960,
    insets: {...NO_INSETS, top: 24, bottom: 20},
  },
  {
    key: "tablet-landscape",
    name: "Tablet landscape",
    width: 960,
    height: 600,
    insets: {...NO_INSETS, top: 24, bottom: 20},
  },
];

const PAD = 12;
const GAP = 16;
const TOOLBAR_H = 48;
const LABEL_H = 22;

const breakpointOf = layout =>
  layout.isWide
    ? "wide ≥768"
    : layout.isTablet
    ? "tablet ≥600"
    : layout.isCompact
    ? "compact <360"
    : "phone";

const PreviewFrame = ({preset, scale, renderFrame, theme}) => {
  const host = useMemo(createModalHost, []);
  const frame = useMemo(
    () => ({x: 0, y: 0, width: preset.width, height: preset.height}),
    [preset.width, preset.height],
  );
  const breakpoint = breakpointOf(getLayout(preset.width, preset.height));

  return (
    <View style={[styles.frameCol, {width: preset.width * scale}]}>
      <Text numberOfLines={1} style={styles.label}>
        {preset.name} · {preset.width}×{preset.height} · {breakpoint}
      </Text>
      <View
        style={[
          styles.frameClip,
          {width: preset.width * scale, height: preset.height * scale},
        ]}>
        <View
          style={[
            styles.frame,
            {
              width: preset.width,
              height: preset.height,
              backgroundColor: theme.background,
              transform: [{scale}],
            },
          ]}>
          <SafeAreaFrameContext.Provider value={frame}>
            <SafeAreaInsetsContext.Provider value={preset.insets}>
              <ResponsiveProvider width={preset.width} height={preset.height}>
                <ModalHostContext.Provider value={host}>
                  {renderFrame(preset)}
                  <ModalHost host={host} />
                </ModalHostContext.Provider>
              </ResponsiveProvider>
            </SafeAreaInsetsContext.Provider>
          </SafeAreaFrameContext.Provider>
        </View>
      </View>
    </View>
  );
};

const DevMultiPreview = ({
  children,
  renderFrame,
  presets = DEFAULT_PRESETS,
}) => {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const [open, setOpen] = useState(false);
  // 'height' = pas tinggi (frame berjajar, geser horizontal),
  // 'width' = pas lebar (grid, geser vertikal).
  const [fit, setFit] = useState("height");

  // Tombol back menutup overlay. Didaftarkan setelah NavigationContainer tiap
  // frame (efek induk jalan setelah efek anak) sehingga dipanggil lebih dulu.
  useEffect(() => {
    if (!open) {
      return;
    }
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      setOpen(false);
      return true;
    });
    return () => sub.remove();
  }, [open]);

  const scale = useMemo(() => {
    if (fit === "width") {
      const maxW = Math.max(...presets.map(p => p.width));
      return Math.min(1, (window.width - PAD * 2) / maxW);
    }
    const maxH = Math.max(...presets.map(p => p.height));
    const availH =
      window.height -
      insets.top -
      insets.bottom -
      TOOLBAR_H -
      LABEL_H -
      PAD * 2;
    // Tidak diperbesar melebihi ukuran asli (mis. emulator tablet).
    return Math.min(1, availH / maxH);
  }, [fit, presets, window.width, window.height, insets.top, insets.bottom]);

  const frames = presets.map(preset => (
    <PreviewFrame
      key={preset.key}
      preset={preset}
      scale={scale}
      renderFrame={renderFrame}
      theme={theme}
    />
  ));

  return (
    <View style={styles.root}>
      {children}

      {open ? (
        <View
          style={[
            styles.overlay,
            {
              backgroundColor: theme.ink,
              paddingTop: insets.top,
              paddingBottom: insets.bottom,
            },
          ]}>
          <View
            style={[styles.toolbar, {backgroundColor: theme.backgroundCard}]}>
            <Text style={[styles.title, {color: theme.textMain}]}>
              Multi Preview
            </Text>
            <Pressable
              onPress={() => setFit(f => (f === "height" ? "width" : "height"))}
              style={[
                styles.toolBtn,
                {backgroundColor: theme.primaryBlueLight},
              ]}>
              <Text style={[styles.toolText, {color: theme.primaryBlue}]}>
                {fit === "height" ? "Pas tinggi" : "Pas lebar"}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setOpen(false)}
              style={[styles.toolBtn, {backgroundColor: theme.primaryBlue}]}>
              <Text style={[styles.toolText, {color: theme.onPrimary}]}>
                Tutup
              </Text>
            </Pressable>
          </View>

          {/* Pohon yang sama untuk kedua mode: ganti mode hanya mengubah
              style/scrollEnabled. Me-remount frame di tengah animasi native
              (transisi stack, Snackbar) membuat RN crash
              "connectAnimatedNodes". */}
          <ScrollView scrollEnabled={fit === "width"}>
            <ScrollView horizontal scrollEnabled={fit === "height"}>
              <View
                style={
                  fit === "height"
                    ? styles.row
                    : [styles.grid, {width: window.width}]
                }>
                {frames}
              </View>
            </ScrollView>
          </ScrollView>
        </View>
      ) : (
        <Pressable
          onPress={() => setOpen(true)}
          accessibilityLabel="Buka Multi Preview"
          style={[
            styles.fab,
            {backgroundColor: theme.primaryBlue, bottom: insets.bottom + 96},
          ]}>
          <Icon name="monitor-cellphone" size={20} color={theme.onPrimary} />
        </Pressable>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  root: {flex: 1},
  overlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 9999,
    elevation: 9999,
  },
  toolbar: {
    height: TOOLBAR_H,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: PAD,
    gap: 8,
  },
  title: {...TYPOGRAPHY.headline, flex: 1},
  toolBtn: {paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8},
  toolText: {fontSize: 13, fontWeight: "600"},
  row: {
    padding: PAD,
    gap: GAP,
    flexDirection: "row",
    alignItems: "flex-start",
  },
  grid: {
    padding: PAD,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: GAP,
  },
  frameCol: {gap: 4},
  label: {
    height: LABEL_H - 4,
    fontSize: 11,
    color: "#FFFFFF",
    opacity: 0.85,
  },
  frameClip: {overflow: "hidden", borderRadius: 8},
  frame: {overflow: "hidden", transformOrigin: "top left"},
  fab: {
    position: "absolute",
    left: 12,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    opacity: 0.85,
    zIndex: 9999,
    elevation: 6,
  },
});

export default DevMultiPreview;
