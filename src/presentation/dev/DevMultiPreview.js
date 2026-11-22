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

// Hanya dimuat saat __DEV__.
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
    name: "Small Android",
    width: 360,
    height: 800,
    insets: {...NO_INSETS, top: 24, bottom: 16},
  },
  {
    key: "standard",
    name: "Standard",
    width: 393,
    height: 852,
    insets: {...NO_INSETS, top: 59, bottom: 34},
  },
  {
    key: "large",
    name: "Large",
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
const TOOLBAR_HEIGHT = 48;
const LABEL_HEIGHT = 22;

// Nama breakpoint untuk label frame.
function breakpointOf(layout) {
  if (layout.isWide) {
    return "wide ≥768";
  }
  if (layout.isTablet) {
    return "tablet ≥600";
  }
  if (layout.isCompact) {
    return "compact <360";
  }
  return "phone";
}

// Satu frame preview.
function PreviewFrame(props) {
  const preset = props.preset;
  const scale = props.scale;
  const theme = props.theme;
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
                  {props.renderFrame(preset)}
                  <ModalHost host={host} />
                </ModalHostContext.Provider>
              </ResponsiveProvider>
            </SafeAreaInsetsContext.Provider>
          </SafeAreaFrameContext.Provider>
        </View>
      </View>
    </View>
  );
}

// Tombol pembuka preview.
function DevMultiPreview(props) {
  let presets = DEFAULT_PRESETS;
  if (props.presets) {
    presets = props.presets;
  }
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const [isOpen, setIsOpen] = useState(false);
  // Mode tampilan preview.
  const [fit, setFit] = useState("height");

  // Tombol back menutup preview.
  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        setIsOpen(false);
        return true;
      },
    );
    return () => subscription.remove();
  }, [isOpen]);

  // Skala frame supaya muat.
  const scale = useMemo(() => {
    let maxWidth = 0;
    let maxHeight = 0;
    for (const preset of presets) {
      maxWidth = Math.max(maxWidth, preset.width);
      maxHeight = Math.max(maxHeight, preset.height);
    }
    if (fit === "width") {
      return Math.min(1, (window.width - PAD * 2) / maxWidth);
    }
    const availableHeight =
      window.height -
      insets.top -
      insets.bottom -
      TOOLBAR_HEIGHT -
      LABEL_HEIGHT -
      PAD * 2;
    return Math.min(1, availableHeight / maxHeight);
  }, [fit, presets, window.width, window.height, insets.top, insets.bottom]);

  // Ganti mode pas tinggi dan pas lebar.
  function toggleFit() {
    if (fit === "height") {
      setFit("width");
    } else {
      setFit("height");
    }
  }

  const frames = presets.map(preset => (
    <PreviewFrame
      key={preset.key}
      preset={preset}
      scale={scale}
      renderFrame={props.renderFrame}
      theme={theme}
    />
  ));

  let fitLabel = "Fit width";
  let frameLayout = [styles.grid, {width: window.width}];
  if (fit === "height") {
    fitLabel = "Fit height";
    frameLayout = styles.row;
  }

  return (
    <View style={styles.root}>
      {props.children}

      {isOpen ? (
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
              onPress={toggleFit}
              style={[
                styles.toolBtn,
                {backgroundColor: theme.primaryBlueLight},
              ]}>
              <Text style={[styles.toolText, {color: theme.primaryBlue}]}>
                {fitLabel}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setIsOpen(false)}
              style={[styles.toolBtn, {backgroundColor: theme.primaryBlue}]}>
              <Text style={[styles.toolText, {color: theme.onPrimary}]}>
                Close
              </Text>
            </Pressable>
          </View>

          {/* Susunan tetap supaya tidak di-remount. */}
          <ScrollView scrollEnabled={fit === "width"}>
            <ScrollView horizontal scrollEnabled={fit === "height"}>
              <View style={frameLayout}>{frames}</View>
            </ScrollView>
          </ScrollView>
        </View>
      ) : (
        <Pressable
          onPress={() => setIsOpen(true)}
          accessibilityLabel="Open multi preview"
          style={[
            styles.fab,
            {backgroundColor: theme.primaryBlue, bottom: insets.bottom + 96},
          ]}>
          <Icon name="monitor-cellphone" size={20} color={theme.onPrimary} />
        </Pressable>
      )}
    </View>
  );
}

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
    height: TOOLBAR_HEIGHT,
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
    height: LABEL_HEIGHT - 4,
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
