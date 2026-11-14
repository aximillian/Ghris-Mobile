// Lonceng di header Home: ikon dengan badge jumlah notifikasi yang belum dibaca. Tanpa badge kalau 0.
import React, {useMemo} from "react";
import {View, Text, StyleSheet, TouchableOpacity} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {useAppTheme} from "../../theme/useAppTheme";

// Lebih dari 9 ditulis "9+".
function badgeText(count) {
  if (count > 9) {
    return "9+";
  }
  return String(count);
}

const NotificationBell = ({count, onPress}) => {
  const theme = useAppTheme();
  const s = useMemo(() => createStyles(theme), [theme]);

  let label = "Notifications";
  if (count > 0) {
    label = `Notifications, ${count} unread`;
  }

  return (
    <TouchableOpacity
      style={s.button}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}>
      <Icon name="bell-outline" size={24} color={theme.textMain} />
      {count > 0 ? (
        <View style={s.badge}>
          <Text style={s.badgeText}>{badgeText(count)}</Text>
        </View>
      ) : null}
    </TouchableOpacity>
  );
};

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
      borderRadius: 9,
      paddingHorizontal: 4,
      backgroundColor: theme.errorColor,
      alignItems: "center",
      justifyContent: "center",
    },
    badgeText: {
      fontSize: 11,
      fontWeight: "700",
      color: theme.onPrimary,
    },
  });

export default NotificationBell;
