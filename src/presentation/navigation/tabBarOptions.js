import React from "react";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";

import {TYPOGRAPHY} from "../theme/typography";
// Tab bar bersama (UI-GUIDELINES B §8): latar bar + hairline atas, ikon aktif
// primary (versi terisi), nonaktif neutral 400 (versi outline), label caption.
const TAB_BAR_BASE_HEIGHT = 58;

export const createTabIcon = (outlineName, filledName = outlineName) =>
  function TabIcon({color, focused}) {
    return (
      <Icon name={focused ? filledName : outlineName} size={24} color={color} />
    );
  };

// Android tidak selalu mengekspos SafeAreaView bawaan RN untuk navigation bar
// (3-button nav/gesture pill beda tinggi per OEM) — pakai inset asli device
// supaya tab bar tidak ketutup/keimpit di sebagian HP.
export const getTabBarScreenOptions = (theme, insets) => ({
  headerShown: false,
  tabBarActiveTintColor: theme.tabBarActive,
  tabBarInactiveTintColor: theme.tabBarInactive,
  tabBarHideOnKeyboard: true,
  tabBarStyle: {
    height: TAB_BAR_BASE_HEIGHT + insets.bottom,
    paddingBottom: Math.max(insets.bottom, 6),
    paddingTop: 6,
    backgroundColor: theme.tabBarBackground,
    borderTopColor: theme.tabBarBorder,
    borderTopWidth: 1,
    elevation: 0,
    shadowOpacity: 0,
  },
  tabBarLabelStyle: {
    fontSize: TYPOGRAPHY.fontSize.caption2,
    fontWeight: "500",
    letterSpacing: 0.1,
  },
  tabBarItemStyle: {
    paddingVertical: 2,
  },
});
