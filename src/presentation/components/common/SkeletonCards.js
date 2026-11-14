// Kerangka kartu abu-abu yang berdenyut pelan, tampil selama daftar atau detail dimuat pertama kali.
import React, {useEffect, useMemo, useRef} from "react";
import {View, StyleSheet, Animated} from "react-native";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING} from "../../theme/spacing";
import {surface} from "../../theme/commonStyles";

// count: jumlah kartu. lines: jumlah baris pendek di bawah judul tiap kartu.
const SkeletonCards = ({count = 4, lines = 1}) => {
  const theme = useAppTheme();
  const s = useMemo(() => createStyles(theme), [theme]);
  const pulse = useRef(new Animated.Value(0.5)).current;

  // Denyut terang-redup berulang selama tampil.
  useEffect(() => {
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
  }, [pulse]);

  const cards = [];
  for (let index = 0; index < count; index++) {
    const rows = [];
    for (let line = 0; line < lines; line++) {
      rows.push(<View key={line} style={s.lineShort} />);
    }
    cards.push(
      <View key={index} style={s.card}>
        <View style={s.lineLong} />
        {rows}
      </View>,
    );
  }

  return (
    <Animated.View
      style={[s.container, {opacity: pulse}]}
      accessibilityLabel="Loading"
      accessibilityRole="progressbar">
      {cards}
    </Animated.View>
  );
};

const createStyles = theme =>
  StyleSheet.create({
    container: {
      ...surface.content(),
      padding: SPACING.md,
      gap: SPACING.smd,
    },
    card: {
      ...surface.card(theme),
      padding: SPACING.md,
      gap: SPACING.sm,
    },
    lineLong: {
      height: 16,
      width: "60%",
      borderRadius: 6,
      backgroundColor: theme.fill,
    },
    lineShort: {
      height: 12,
      width: "40%",
      borderRadius: 6,
      backgroundColor: theme.fill,
    },
  });

export default SkeletonCards;
