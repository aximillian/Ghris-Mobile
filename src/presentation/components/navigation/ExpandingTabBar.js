/**
 * ExpandingTabBar — "Zen Minimalism" Expanding Tabs
 *
 * Active tab  : pill (primary) icon + label, smooth width expansion
 * Inactive tab: icon only, neutral 400
 *
 * All animations use useNativeDriver:false because we animate layout
 * properties (flex, backgroundColor). Duration 260ms feels instant yet
 * smooth for users who are tired and just want to tap and go.
 *
 * NOTE: not currently wired into any navigator (BottomTabNavigator /
 * LeadBottomTabNavigator use the default tab bar instead) — colors below
 * are static brand-token values, not read from useAppTheme().
 */
import React, {useRef, useEffect} from "react";
import {View, Text, TouchableOpacity, StyleSheet, Animated} from "react-native";
import {COLORS} from "../../theme/colors";

import {RADIUS} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";
// ─── Tokens ──────────────────────────────────────────────────────────────────
const PILL_COLOR = COLORS.primaryBlue;
const ICON_INACTIVE = COLORS.tabBarInactive;
const BAR_BG = COLORS.tabBarBackground;
const ICON_SIZE = 22;
const DURATION = 260;

// ─── Component ───────────────────────────────────────────────────────────────
const ExpandingTabBar = ({state, descriptors, navigation, insets}) => {
  // Create animation values once — one per tab
  const anim = useRef(
    state.routes.map((_, i) => new Animated.Value(i === state.index ? 1 : 0)),
  ).current;

  const prevIndex = useRef(state.index);

  useEffect(() => {
    if (prevIndex.current === state.index) {
      return;
    }
    Animated.parallel([
      Animated.timing(anim[prevIndex.current], {
        toValue: 0,
        duration: DURATION,
        useNativeDriver: false,
      }),
      Animated.timing(anim[state.index], {
        toValue: 1,
        duration: DURATION,
        useNativeDriver: false,
      }),
    ]).start();
    prevIndex.current = state.index;
  }, [state.index]); // eslint-disable-line react-hooks/exhaustive-deps

  const bottomPad = insets.bottom > 0 ? insets.bottom : 10;

  return (
    <View style={[styles.bar, {paddingBottom: bottomPad}]}>
      {state.routes.map((route, index) => {
        const {options} = descriptors[route.key];
        const a = anim[index];
        const focused = state.index === index;

        const label =
          typeof options.tabBarLabel === "string"
            ? options.tabBarLabel
            : options.title ?? route.name;

        // flex: inactive=1, active=2.6
        const tabFlex = a.interpolate({
          inputRange: [0, 1],
          outputRange: [1, 2.6],
        });

        // pill background fades in
        const pillBg = a.interpolate({
          inputRange: [0, 1],
          outputRange: [BAR_BG, PILL_COLOR],
        });

        // label slides in (maxWidth 0 → 80) and fades in (second half)
        const labelWidth = a.interpolate({
          inputRange: [0, 0.4, 1],
          outputRange: [0, 0, 80],
        });
        const labelOpacity = a.interpolate({
          inputRange: [0, 0.65, 1],
          outputRange: [0, 0, 1],
        });

        // cross-fade: white icon (active) vs dim blue icon (inactive)
        const activeOpacity = a;
        const inactiveOpacity = a.interpolate({
          inputRange: [0, 1],
          outputRange: [1, 0],
        });

        const iconActive = options.tabBarIcon?.({
          color: COLORS.onPrimary,
          size: ICON_SIZE,
          focused: true,
        });
        const iconInactive = options.tabBarIcon?.({
          color: ICON_INACTIVE,
          size: ICON_SIZE,
          focused: false,
        });

        const onPress = () => {
          const event = navigation.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });
          if (!focused && !event.defaultPrevented) {
            navigation.navigate(route.name, route.params);
          }
        };

        return (
          <Animated.View key={route.key} style={{flex: tabFlex}}>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityState={focused ? {selected: true} : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel}
              onPress={onPress}
              onLongPress={() =>
                navigation.emit({type: "tabLongPress", target: route.key})
              }
              activeOpacity={0.8}
              style={styles.tab}>
              <Animated.View style={[styles.pill, {backgroundColor: pillBg}]}>
                {/* Icon box — two layers cross-fading */}
                <View style={styles.iconBox}>
                  <Animated.View
                    style={[styles.layer, {opacity: inactiveOpacity}]}>
                    {iconInactive}
                  </Animated.View>
                  <Animated.View
                    style={[styles.layer, {opacity: activeOpacity}]}>
                    {iconActive}
                  </Animated.View>
                </View>

                {/* Expanding label */}
                <Animated.View
                  style={[
                    styles.labelWrap,
                    {maxWidth: labelWidth, opacity: labelOpacity},
                  ]}>
                  <Text style={styles.label} numberOfLines={1}>
                    {label}
                  </Text>
                </Animated.View>
              </Animated.View>
            </TouchableOpacity>
          </Animated.View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: BAR_BG,
    paddingHorizontal: 8,
    paddingTop: 10,
    // Rounded top, tanpa bayangan berwarna (B §5)
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
  },
  tab: {
    alignItems: "center",
    justifyContent: "center",
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: RADIUS.full,
    paddingVertical: 9,
    paddingHorizontal: 10,
    overflow: "hidden",
  },
  iconBox: {
    width: ICON_SIZE,
    height: ICON_SIZE,
  },
  layer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },
  labelWrap: {
    overflow: "hidden",
    marginLeft: 5,
  },
  label: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    fontWeight: "700",
    color: COLORS.onPrimary,
    letterSpacing: 0,
  },
});

export default ExpandingTabBar;
