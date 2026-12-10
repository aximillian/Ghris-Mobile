import React from "react";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {TYPOGRAPHY} from "../theme/typography";
import {SPACING, RADIUS, SHADOWS} from "../theme/spacing";

const TAB_BAR_BASE_HEIGHT = 60;

// Buat ikon tab: outline saat tidak aktif, terisi saat aktif.
export function createTabIcon(outlineName, filledName) {
  let activeName = outlineName;
  if (filledName) {
    activeName = filledName;
  }
  // Fungsi yang dipanggil tab bar untuk tiap tab.
  function TabIcon(props) {
    let name = outlineName;
    if (props.focused) {
      name = activeName;
    }
    return <Icon name={name} size={24} color={props.color} />;
  }
  return TabIcon;
}

// Tab bar bersudut atas dengan garis tipis.
// Terang ditambah bayangan ke atas, gelap tanpa bayangan.
export function getTabBarScreenOptions(theme, insets) {
  let shadowStyle = {
    ...SHADOWS.lg,
    shadowOffset: {width: 0, height: -4},
  };
  if (theme.isDark) {
    shadowStyle = SHADOWS.none;
  }
  const edgeStyle = {
    ...shadowStyle,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: theme.separator,
  };

  return {
    headerShown: false,
    tabBarActiveTintColor: theme.primaryBlue,
    tabBarInactiveTintColor: theme.textSecondary,
    tabBarHideOnKeyboard: true,
    tabBarStyle: {
      height: TAB_BAR_BASE_HEIGHT + insets.bottom,
      paddingTop: SPACING.sm,
      paddingBottom: Math.max(insets.bottom, SPACING.sm),
      backgroundColor: theme.surface,
      borderTopLeftRadius: RADIUS.dialog,
      borderTopRightRadius: RADIUS.dialog,
      ...edgeStyle,
    },
    tabBarLabelStyle: {
      ...TYPOGRAPHY.caption2,
      fontWeight: "600",
    },
  };
}
