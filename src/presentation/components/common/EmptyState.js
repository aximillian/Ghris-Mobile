import React from "react";
import {View, Text, StyleSheet} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import Button from "./Button";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";

// Isi layar saat daftar kosong atau gagal dimuat.
function EmptyState(props) {
  const theme = useAppTheme();

  return (
    <View style={styles.container}>
      <Icon name={props.icon} size={48} color={theme.textMuted} />
      <Text style={[styles.title, {color: theme.textSecondary}]}>
        {props.title}
      </Text>
      {props.message ? (
        <Text style={[styles.message, {color: theme.textMuted}]}>
          {props.message}
        </Text>
      ) : null}
      {props.actionTitle ? (
        <Button
          title={props.actionTitle}
          variant="tonal"
          onPress={props.onAction}
          style={styles.action}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.lg,
  },
  title: {
    ...TYPOGRAPHY.headline,
    textAlign: "center",
    marginTop: SPACING.md,
  },
  message: {
    ...TYPOGRAPHY.footnote,
    textAlign: "center",
    marginTop: SPACING.sm,
  },
  action: {
    marginTop: SPACING.md,
  },
});

export default EmptyState;
