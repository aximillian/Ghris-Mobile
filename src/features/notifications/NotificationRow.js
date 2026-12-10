import React, {useMemo} from "react";
import {View, Text, StyleSheet, TouchableOpacity} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";

// Ikon tile per jenis notifikasi.
const ICON_OF = {
  attendance: "clipboard-text-outline",
  leave: "calendar-blank-outline",
  reimbursement: "receipt",
  team: "account-group-outline",
  approval: "inbox-arrow-down-outline",
  document: "file-document-outline",
  account: "account-outline",
};

// Ikon untuk jenis notifikasi.
function iconOf(type) {
  if (ICON_OF[type]) {
    return ICON_OF[type];
  }
  return "bell-outline";
}

// Waktu relatif, contoh "2h ago".
function timeAgo(value) {
  const minutes = Math.floor((Date.now() - new Date(value).getTime()) / 60000);
  if (minutes < 1) {
    return "Just now";
  }
  if (minutes < 60) {
    return `${minutes}m ago`;
  }
  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `${hours}h ago`;
  }
  const days = Math.floor(hours / 24);
  if (days < 7) {
    return `${days}d ago`;
  }
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });
}

// Satu baris notifikasi.
function NotificationRow(props) {
  const item = props.item;
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const isUnread = !item.readAt;
  let readLabel = "";
  if (isUnread) {
    readLabel = "Unread. ";
  }

  return (
    <TouchableOpacity
      style={[styles.row, isUnread && styles.rowUnread]}
      activeOpacity={0.7}
      onPress={props.onPress}
      accessibilityLabel={`${readLabel}${item.title}. ${item.body}`}>
      <View style={styles.dotSlot}>
        {isUnread ? <View style={styles.dot} /> : null}
      </View>
      <View style={styles.iconTile}>
        <Icon name={iconOf(item.type)} size={20} color={theme.primaryBlue} />
      </View>
      <View style={styles.flex}>
        <Text style={styles.title} numberOfLines={1}>
          {item.title}
        </Text>
        <Text style={styles.body} numberOfLines={2}>
          {item.body}
        </Text>
        <Text style={styles.time}>{timeAgo(item.createdAt)}</Text>
      </View>
    </TouchableOpacity>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    row: {
      ...surface.card(theme),
      flexDirection: "row",
      alignItems: "flex-start",
      gap: SPACING.md,
      padding: SPACING.md,
      marginBottom: SPACING.sm,
    },
    rowUnread: {
      backgroundColor: theme.primaryBlueLight,
    },
    dotSlot: {
      width: 8,
      paddingTop: SPACING.md,
    },
    dot: {
      width: 8,
      height: 8,
      borderRadius: RADIUS.full,
      backgroundColor: theme.primaryBlue,
    },
    iconTile: {
      width: 40,
      height: 40,
      borderRadius: RADIUS.control,
      backgroundColor: theme.backgroundSecondary,
      alignItems: "center",
      justifyContent: "center",
    },
    flex: {
      flex: 1,
    },
    title: {
      ...TYPOGRAPHY.headline,
      color: theme.textMain,
    },
    body: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textSecondary,
    },
    time: {
      ...TYPOGRAPHY.footnote,
      color: theme.textMuted,
      marginTop: SPACING.sm,
    },
  });

export default NotificationRow;
