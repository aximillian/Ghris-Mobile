import React from "react";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {TYPOGRAPHY} from "../theme/typography";

const TAB_BAR_BASE_HEIGHT = 58;

// Buat ikon tab.
export function createTabIcon(outlineName, filledName) {
  let activeName = outlineName;
  if (filledName) {
    activeName = filledName;
  }
  // Ikon yang digambar tab bar, warnanya dari tab bar.
  function TabIcon(props) {
    let name = outlineName;
    if (props.focused) {
      name = activeName;
    }
    return <Icon name={name} size={24} color={props.color} />;
  }
  return TabIcon;
}

// Pengaturan tab bar.
export function getTabBarScreenOptions(theme, insets) {
  return {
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
  };
}
