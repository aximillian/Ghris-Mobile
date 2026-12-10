import React, {useEffect, useMemo, useRef} from "react";
import {View, StyleSheet, Animated} from "react-native";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING, RADIUS, SCREEN_MARGIN} from "../../theme/spacing";
import {surface} from "../../theme/commonStyles";
import {useReducedMotion} from "../../hooks/useReducedMotion";

// Kerangka kartu saat memuat.
function SkeletonCards(props) {
  let count = props.count;
  if (count === undefined) {
    count = 4;
  }
  let lines = props.lines;
  if (lines === undefined) {
    lines = 1;
  }
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const pulse = useRef(new Animated.Value(0.5)).current;
  const reducedMotion = useReducedMotion();

  // Denyut terang-redup berulang selama tampil.
  useEffect(() => {
    if (reducedMotion) {
      pulse.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.5,
          duration: 700,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse, reducedMotion]);

  // Susun kartu abu-abu.
  const cards = [];
  for (let index = 0; index < count; index++) {
    const rows = [];
    for (let line = 0; line < lines; line++) {
      rows.push(<View key={line} style={styles.lineShort} />);
    }
    cards.push(
      <View key={index} style={styles.card}>
        <View style={styles.lineLong} />
        {rows}
      </View>,
    );
  }

  return (
    <Animated.View
      style={[styles.container, {opacity: pulse}]}
      accessibilityLabel="Loading"
      accessibilityState={{busy: true}}
      accessibilityRole="progressbar">
      {cards}
    </Animated.View>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    container: {
      ...surface.content(),
      padding: SCREEN_MARGIN,
      gap: SPACING.md,
    },
    card: {
      ...surface.card(theme),
      padding: SPACING.md,
      gap: SPACING.sm,
    },
    lineLong: {
      height: 16,
      width: "60%",
      borderRadius: RADIUS.badge,
      backgroundColor: theme.fill,
    },
    lineShort: {
      height: 12,
      width: "40%",
      borderRadius: RADIUS.badge,
      backgroundColor: theme.fill,
    },
  });

export default SkeletonCards;
