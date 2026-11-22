import React, {useMemo} from "react";
import {View, Text, StyleSheet} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import Button from "../../presentation/components/common/Button";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";

// Isi daftar Approval.
function ApprovalEmptyState(props) {
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  if (props.loadError) {
    return (
      <View style={styles.emptyContainer}>
        <Icon name="cloud-alert" size={48} color={theme.textMuted} />
        <Text style={styles.emptyText}>{props.loadError}</Text>
        <Button title="Try again" variant="tonal" onPress={props.onRetry} />
      </View>
    );
  }

  let text = "You're all caught up";
  if (props.view === "history") {
    text = "Nothing decided yet";
  }
  return (
    <View style={styles.emptyContainer}>
      <Icon name="check-circle-outline" size={48} color={theme.textMuted} />
      <Text style={styles.emptyText}>{text}</Text>
    </View>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    emptyContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingVertical: SPACING.xxl,
      gap: SPACING.md,
    },
    emptyText: {
      ...TYPOGRAPHY.headline,
      color: theme.textSecondary,
      textAlign: "center",
    },
  });

export default ApprovalEmptyState;
