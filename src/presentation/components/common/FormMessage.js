import React from "react";
import {View, Text, StyleSheet} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING, RADIUS} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";

// Pesan semantik: error, warning (termasuk alasan nonaktif), success, atau info.
function FormMessage(props) {
  const theme = useAppTheme();
  if (!props.message) {
    return null;
  }
  const tones = {
    error: {
      fg: theme.errorColor,
      bg: theme.errorLight,
      icon: "alert-circle-outline",
    },
    warning: {fg: theme.warning, bg: theme.warningLight, icon: "alert-outline"},
    success: {
      fg: theme.success,
      bg: theme.successLight,
      icon: "check-circle-outline",
    },
    info: {fg: theme.info, bg: theme.infoLight, icon: "information-outline"},
  };
  const tone = tones[props.tone] || tones.error;
  return (
    <View
      style={[styles.box, {backgroundColor: tone.bg}]}
      accessibilityLiveRegion="polite">
      <Icon name={tone.icon} size={20} color={tone.fg} />
      <Text style={[styles.text, {color: tone.fg}]}>{props.message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: "row",
    gap: SPACING.sm,
    padding: SPACING.md,
    borderRadius: RADIUS.tile,
    marginBottom: SPACING.md,
  },
  text: {...TYPOGRAPHY.subheadline, flex: 1},
});

export default FormMessage;
