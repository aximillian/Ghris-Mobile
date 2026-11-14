// Satu baris ikon kecil + teks di kartu daftar. Bawaannya satu baris, sisanya dipotong.
import React, {useMemo} from "react";
import {View, Text, StyleSheet} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";

// numberOfLines 0 berarti teks tampil lengkap.
const MetaLine = ({icon, text, iconColor, numberOfLines = 1}) => {
  const theme = useAppTheme();
  const s = useMemo(() => createStyles(theme), [theme]);

  let color = theme.textSecondary;
  if (iconColor) {
    color = iconColor;
  }

  return (
    <View style={s.row}>
      <Icon name={icon} size={16} color={color} />
      <Text style={s.text} numberOfLines={numberOfLines}>
        {text}
      </Text>
    </View>
  );
};

const createStyles = theme =>
  StyleSheet.create({
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.xs,
    },
    text: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
      flexShrink: 1,
    },
  });

export default MetaLine;
