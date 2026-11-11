import React, {useContext} from "react";
import {StyleSheet, View} from "react-native";
import {SafeAreaView} from "react-native-safe-area-context";
import {BottomTabBarHeightContext} from "@react-navigation/bottom-tabs";
import {useResponsive} from "../../theme/responsive";

/**
 * Pembungkus root setiap layar (UI-GUIDELINES Bagian A §5).
 *
 * Menggantikan `SafeAreaView` dari 'react-native', yang HANYA bekerja di iOS.
 * Di Android (targetSdk 35 → edge-to-edge wajib di Android 15) konten
 * sebelumnya bisa tertimpa status bar / navigation bar.
 *
 * - Safe area dari `react-native-safe-area-context` (iOS & Android).
 * - Tepi bawah otomatis: di dalam bottom tab, tab bar sudah menangani inset
 *   bawah → tidak ditambah lagi (tidak dobel). Di layar stack → ditambah.
 * - Tablet/foldable: konten dikunci `contentMaxWidth` dan di-center; sisi
 *   kiri-kanan memakai warna latar yang sama dengan layar (A P5).
 * - `style` diteruskan apa adanya, jadi tata letak isi layar tidak berubah.
 */
export default function Screen({
  children,
  style,
  edges,
  maxWidth,
  fullWidth = false,
  ...rest
}) {
  const tabBarHeight = useContext(BottomTabBarHeightContext);
  const {contentMaxWidth} = useResponsive();
  const insideTabs = tabBarHeight !== undefined;
  const resolvedEdges =
    edges ??
    (insideTabs
      ? ["top", "left", "right"]
      : ["top", "left", "right", "bottom"]);

  const flat = StyleSheet.flatten(style) || {};

  return (
    <View style={[styles.outer, {backgroundColor: flat.backgroundColor}]}>
      <SafeAreaView
        edges={resolvedEdges}
        style={[
          styles.inner,
          style,
          !fullWidth && {maxWidth: maxWidth ?? contentMaxWidth},
        ]}
        {...rest}>
        {children}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {flex: 1, alignItems: "center"},
  inner: {flex: 1, width: "100%"},
});
