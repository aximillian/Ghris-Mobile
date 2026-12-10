import React from "react";
import {View, Text, StyleSheet} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";

// Pesan di bawah field: error, alasan nonaktif, lalu petunjuk.
function FieldHint(props) {
  const theme = useAppTheme();
  const isWarning =
    !props.error && props.disabled === true && Boolean(props.disabledReason);

  let message = props.hint;
  let color = theme.textSecondary;
  let icon = null;
  if (isWarning) {
    message = props.disabledReason;
    color = theme.warning;
    icon = "lock-outline";
  }
  if (props.error) {
    message = props.error;
    color = theme.errorColor;
    icon = "alert-circle-outline";
  }
  if (!message) {
    return null;
  }

  return (
    <View style={styles.row} accessibilityLiveRegion={icon ? "polite" : "none"}>
      {icon ? <Icon name={icon} size={18} color={color} /> : null}
      <Text style={[styles.text, {color: color}]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },
  text: {...TYPOGRAPHY.footnote, flexShrink: 1, textAlign: "left"},
});

export default FieldHint;
