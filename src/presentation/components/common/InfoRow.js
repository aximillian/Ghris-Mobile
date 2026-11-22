import React, {useMemo} from "react";
import {View, Text, StyleSheet} from "react-native";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";

// last menghilangkan garis bawah di baris terakhir.
function InfoRow(props) {
  const {label, value} = props;
  const multiline = props.multiline === true;
  const last = props.last === true;
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const rowStyles = [styles.row];
  if (multiline) {
    rowStyles.push(styles.column);
  }
  if (!last) {
    rowStyles.push(styles.divider);
  }

  // Teks dibungkus Text, lainnya apa adanya.
  let content = value;
  if (typeof value === "string" || typeof value === "number") {
    let valueStyle = styles.value;
    if (multiline) {
      valueStyle = styles.valueMultiline;
    }
    content = <Text style={valueStyle}>{value}</Text>;
  }

  return (
    <View style={rowStyles}>
      <Text style={styles.label}>{label}</Text>
      {content}
    </View>
  );
}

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
