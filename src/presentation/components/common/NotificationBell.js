import React, {useMemo} from "react";
import {View, Text, StyleSheet, TouchableOpacity} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING, RADIUS} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";

// Lebih dari 9 ditulis "9+".
function badgeText(count) {
  if (count > 9) {
    return "9+";
  }
  return String(count);
}

// Tombol lonceng.
function NotificationBell(props) {
  const {count, onPress} = props;
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  let label = "Notifications";
  if (count > 0) {
    label = `Notifications, ${count} unread`;
  }

  return (
    <TouchableOpacity
      style={styles.button}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}>
      <Icon name="bell-outline" size={24} color={theme.textMain} />
      {count > 0 ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badgeText(count)}</Text>
        </View>
      ) : null}
    </TouchableOpacity>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    button: {
      width: 44,
      height: 44,
      alignItems: "center",
      justifyContent: "center",
    },
    badge: {
      position: "absolute",
      top: 4,
      right: 2,
      minWidth: 18,
      height: 18,
      borderRadius: RADIUS.full,
      paddingHorizontal: SPACING.sm,
      backgroundColor: theme.errorColor,
      alignItems: "center",
      justifyContent: "center",
    },
    badgeText: {
      ...TYPOGRAPHY.caption2,
      fontWeight: "700",
      color: theme.onPrimary,
    },
  });

export default NotificationBell;
