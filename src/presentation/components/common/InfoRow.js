// Satu baris "label : nilai" di layar Detail. multiline menaruh nilai di bawah label untuk teks panjang.
import React, {useMemo} from "react";
import {View, Text, StyleSheet} from "react-native";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";

const InfoRow = ({label, value, multiline = false, last = false}) => {
  const theme = useAppTheme();
  const s = useMemo(() => createStyles(theme), [theme]);

  const rowStyles = [s.row];
  if (multiline) {
    rowStyles.push(s.column);
  }
  if (!last) {
    rowStyles.push(s.divider);
  }

  // Nilai berupa teks dibungkus Text. Nilai lain, contoh chip tanggal, ditampilkan apa adanya.
  let content = value;
  if (typeof value === "string" || typeof value === "number") {
    let valueStyle = s.value;
    if (multiline) {
      valueStyle = s.valueMultiline;
    }
    content = <Text style={valueStyle}>{value}</Text>;
  }

  return (
    <View style={rowStyles}>
      <Text style={s.label}>{label}</Text>
      {content}
    </View>
  );
};

const createStyles = theme =>
  StyleSheet.create({
    row: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingVertical: SPACING.sm,
      gap: SPACING.sm,
    },
    column: {
      flexDirection: "column",
      alignItems: "stretch",
      gap: SPACING.xs,
    },
    divider: {
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: theme.border,
    },
    label: {
      ...TYPOGRAPHY.footnote,
      fontSize: TYPOGRAPHY.fontSize.sm,
      color: theme.textSecondary,
    },
    value: {
      ...TYPOGRAPHY.subheadline,
      fontSize: TYPOGRAPHY.fontSize.sm,
      color: theme.textMain,
      flex: 1,
      textAlign: "right",
    },
    valueMultiline: {
      fontSize: TYPOGRAPHY.fontSize.sm,
      color: theme.textMain,
      lineHeight: 20,
    },
  });

export default InfoRow;
