import React, {useContext} from "react";
import {StyleSheet, View, StatusBar} from "react-native";
import {SafeAreaView} from "react-native-safe-area-context";
import {BottomTabBarHeightContext} from "@react-navigation/bottom-tabs";
import {useResponsive} from "../../theme/responsive";
import {useAppTheme} from "../../theme/useAppTheme";

// Bingkai setiap layar: tepi aman, latar, dan status bar.
function Screen(props) {
  const {children, style, edges, maxWidth, fullWidth, ...rest} = props;
  const theme = useAppTheme();
  const tabBarHeight = useContext(BottomTabBarHeightContext);
  const responsive = useResponsive();
  const isInsideTabs = tabBarHeight !== undefined;

  // Di dalam tab, tepi bawah sudah dijaga tab bar.
  let resolvedEdges = edges;
  if (!resolvedEdges) {
    if (isInsideTabs) {
      resolvedEdges = ["top", "left", "right"];
    } else {
      resolvedEdges = ["top", "left", "right", "bottom"];
    }
  }

  let contentWidth = responsive.contentMaxWidth;
  if (maxWidth !== undefined && maxWidth !== null) {
    contentWidth = maxWidth;
  }

  // Latar bawaan dari tema, boleh diganti lewat style.
  let backgroundColor = theme.background;
  const flatStyle = StyleSheet.flatten(style);
  if (flatStyle && flatStyle.backgroundColor) {
    backgroundColor = flatStyle.backgroundColor;
  }

  let barStyle = "dark-content";
  if (theme.isDark) {
    barStyle = "light-content";
  }

  return (
    <View style={[styles.outer, {backgroundColor: backgroundColor}]}>
      <StatusBar barStyle={barStyle} backgroundColor={backgroundColor} />
      <SafeAreaView
        edges={resolvedEdges}
        style={[
          styles.inner,
          {backgroundColor: backgroundColor},
          style,
          !fullWidth && {maxWidth: contentWidth},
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

export default Screen;
