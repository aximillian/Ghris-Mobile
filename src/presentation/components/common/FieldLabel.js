import React from "react";
import {Text, StyleSheet} from "react-native";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";

// Label isian dengan penanda wajib atau opsional.
function FieldLabel(props) {
  const theme = useAppTheme();
  if (!props.label) {
    return null;
  }

  let marker = null;
  if (props.required) {
    marker = <Text style={{color: theme.errorColor}}> *</Text>;
  } else if (props.optional) {
    marker = <Text style={{color: theme.textSecondary}}> (optional)</Text>;
  }

  return (
    <Text style={[styles.label, {color: theme.textBody}, props.style]}>
      {props.label}
      {marker}
    </Text>
  );
}

const styles = StyleSheet.create({
  label: {
    ...TYPOGRAPHY.subheadline,
    fontWeight: "600",
    textAlign: "left",
    alignSelf: "stretch",
    marginBottom: SPACING.sm,
  },
});

export default FieldLabel;
