import React, {useContext} from "react";
import {StyleSheet, View} from "react-native";
import {SafeAreaView} from "react-native-safe-area-context";
import {BottomTabBarHeightContext} from "@react-navigation/bottom-tabs";
import {useResponsive} from "../../theme/responsive";

// Jaga tepi bawah layar.
function Screen(props) {
  const {children, style, edges, maxWidth, fullWidth, ...rest} = props;
  const tabBarHeight = useContext(BottomTabBarHeightContext);
  const responsive = useResponsive();
  const isInsideTabs = tabBarHeight !== undefined;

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

  // Warna latar sisi tablet.
  let flatStyle = StyleSheet.flatten(style);
  if (!flatStyle) {
    flatStyle = {};
  }

  return (
    <View style={[styles.outer, {backgroundColor: flatStyle.backgroundColor}]}>
      <SafeAreaView
        edges={resolvedEdges}
        style={[styles.inner, style, !fullWidth && {maxWidth: contentWidth}]}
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
