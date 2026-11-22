import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Pressable,
} from "react-native";
import AppModal from "./AppModal";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING, RADIUS, SHADOWS} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";

// Ikon dialog.
const ICON_MAP = {
  error: {name: "alert-circle-outline", colorKey: "error", bgKey: "errorLight"},
  success: {
    name: "check-circle-outline",
    colorKey: "success",
    bgKey: "successLight",
  },
  warning: {name: "alert-outline", colorKey: "warning", bgKey: "warningLight"},
  info: {
    name: "information-outline",
    colorKey: "primaryBlue",
    bgKey: "primaryBlueLight",
  },
  confirm: {
    name: "help-circle-outline",
    colorKey: "primaryBlue",
    bgKey: "primaryBlueLight",
  },
  logout: {name: "logout", colorKey: "error", bgKey: "errorLight"},
  delete: {name: "trash-can-outline", colorKey: "error", bgKey: "errorLight"},
};

// Warna ikon untuk satu aksi di daftar aksi.
function getActionIconColor(action, theme) {
  if (action.variant === "destructive") {
    return theme.error;
  }
  if (action.variant === "cancel") {
    return theme.textSecondary;
  }
  return theme.primaryBlue;
}

// Warna tombol konfirmasi.
function getConfirmColor(confirmVariant, theme) {
  if (confirmVariant === "destructive") {
    return theme.error;
  }
  if (confirmVariant === "success") {
    return theme.success;
  }
  return theme.primaryBlue;
}

// Dialog bersama.
function ConfirmModal(props) {
  const {variant, title, message, onConfirm, onCancel, onClose, actions} =
    props;
  const visible = props.visible === true;
  let type = "confirm";
  if (props.type) {
    type = props.type;
  }
  let confirmText = "Close";
  if (props.confirmText !== undefined) {
    confirmText = props.confirmText;
  }
  let cancelText = "Cancel";
  if (props.cancelText !== undefined) {
    cancelText = props.cancelText;
  }
  const theme = useAppTheme();
  const styles = createStyles(theme);

  // Ikon di atas judul, hanya kalau variant diisi.
  let icon = null;
  if (variant) {
    icon = ICON_MAP[variant];
  }
  let iconColor = theme.primaryBlue;
  let iconBackground = theme.primaryBlueLight;
  if (icon) {
    if (theme[icon.colorKey] !== undefined) {
      iconColor = theme[icon.colorKey];
    }
    if (theme[icon.bgKey] !== undefined) {
      iconBackground = theme[icon.bgKey];
    }
  }

  // Dialog info tertutup saat latar diketuk.
  let handleOverlayPress;
  if (type === "info") {
    handleOverlayPress = onConfirm;
  }

  // Tutup dialog lalu jalankan aksi yang dipilih.
  function handleActionPress(action) {
    if (onClose) {
      onClose();
    }
    if (action.onPress) {
      action.onPress();
    }
  }

  // Susunan tombol dialog.
  let buttons;
  if (type === "actions" && Array.isArray(actions)) {
    buttons = (
      <View style={styles.actionsCol}>
        {actions.map((action, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.actionRow,
              action.variant === "cancel" && styles.actionRowCancel,
            ]}
            activeOpacity={0.7}
            onPress={() => handleActionPress(action)}>
            {action.icon ? (
              <Icon
                name={action.icon}
                size={20}
                color={getActionIconColor(action, theme)}
                style={styles.actionIcon}
              />
            ) : null}
            <Text
              style={[
                styles.actionText,
                action.variant === "cancel" && styles.actionTextCancel,
                action.variant === "destructive" && {color: theme.error},
              ]}>
              {action.text}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  } else if (type === "info" || !onCancel) {
    buttons = (
      <TouchableOpacity
        style={[
          styles.btn,
          styles.btnFull,
          {backgroundColor: theme.primaryBlue},
        ]}
        activeOpacity={0.8}
        onPress={onConfirm}>
        <Text style={styles.btnText}>{confirmText}</Text>
      </TouchableOpacity>
    );
  } else {
    const confirmColor = getConfirmColor(props.confirmVariant, theme);
    buttons = (
      <View style={styles.btnRow}>
        <TouchableOpacity
          style={[styles.btn, styles.btnRowItem, styles.btnCancel]}
          activeOpacity={0.7}
          onPress={onCancel}>
          <Text style={[styles.btnText, {color: theme.primaryBlue}]}>
            {cancelText}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.btn,
            {backgroundColor: confirmColor},
            styles.btnRowItem,
          ]}
          activeOpacity={0.8}
          onPress={onConfirm}>
          <Text style={styles.btnText}>{confirmText}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <AppModal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent>
      <Pressable style={styles.overlay} onPress={handleOverlayPress}>
        <Pressable style={styles.card}>
          {/* Ikon di lingkaran */}
          {icon && (
            <View
              style={[styles.iconCircle, {backgroundColor: iconBackground}]}>
              <Icon name={icon.name} size={28} color={iconColor} />
            </View>
          )}

          {title ? (
            <Text style={[styles.title, icon ? {marginTop: SPACING.md} : null]}>
              {title}
            </Text>
          ) : null}

          {message ? <Text style={styles.message}>{message}</Text> : null}

          <View style={styles.divider} />

          {buttons}
        </Pressable>
      </Pressable>
    </AppModal>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: theme.overlay,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: SPACING.lg,
    },
    card: {
      width: "100%",
      maxWidth: 340,
      backgroundColor: theme.backgroundCard,
      borderRadius: RADIUS.xl,
      paddingHorizontal: SPACING.lg,
      paddingTop: SPACING.lg,
      paddingBottom: SPACING.mlg,
      alignItems: "center",
      ...SHADOWS.xl,
    },
    iconCircle: {
      width: 56,
      height: 56,
      borderRadius: RADIUS.full,
      justifyContent: "center",
      alignItems: "center",
    },
    title: {
      ...TYPOGRAPHY.headline,
      color: theme.textMain,
      textAlign: "center",
      marginTop: SPACING.sm,
    },
    message: {
      ...TYPOGRAPHY.footnote,
      fontSize: TYPOGRAPHY.fontSize.sm,
      lineHeight: 20,
      color: theme.textSecondary,
      textAlign: "center",
      marginTop: SPACING.xs,
    },
    divider: {
      width: "100%",
      height: SPACING.mlg,
    },
    btnRow: {
      flexDirection: "row",
      gap: SPACING.sm,
      width: "100%",
    },
    // Sengaja tanpa flex.
    btn: {
      minHeight: 48,
      paddingHorizontal: SPACING.md,
      borderRadius: RADIUS.md,
      alignItems: "center",
      justifyContent: "center",
    },
    // Lebar sama di baris dua tombol.
    btnRowItem: {
      flex: 1,
    },
    // Cancel memakai latar abu muda.
    btnCancel: {
      backgroundColor: theme.backgroundSecondary,
    },
    btnFull: {
      alignSelf: "stretch",
    },
    btnText: {
      ...TYPOGRAPHY.headline,
      fontSize: TYPOGRAPHY.fontSize.md,
      color: theme.onPrimary,
    },
    // Daftar aksi.
    actionsCol: {
      width: "100%",
    },
    actionRow: {
      flexDirection: "row",
      alignItems: "center",
      minHeight: 52,
      borderTopWidth: 1,
      borderTopColor: theme.separator,
    },
    actionRowCancel: {
      marginTop: SPACING.xs,
    },
    actionIcon: {
      marginRight: SPACING.sm,
    },
    actionText: {
      ...TYPOGRAPHY.body,
      fontWeight: "500",
      color: theme.primaryBlue,
    },
    actionTextCancel: {
      color: theme.textSecondary,
    },
  });

export default ConfirmModal;
