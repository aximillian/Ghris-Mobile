import React from "react";
import {View, Text, StyleSheet, Pressable} from "react-native";
import AppModal from "./AppModal";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING, RADIUS, SHADOWS} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";
import Button from "./Button";
import {useResponsive} from "../../theme/responsive";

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

// Warna tombol konfirmasi.
function getConfirmVariant(confirmVariant) {
  if (confirmVariant === "destructive") {
    return "danger";
  }
  if (confirmVariant === "success") {
    return "success";
  }
  return "primary";
}

// Dialog bersama.
function ConfirmModal(props) {
  const {variant, title, message, onConfirm, onCancel, onClose} = props;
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
  const responsive = useResponsive();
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

  // Susunan tombol dialog.
  let buttons;
  if (type === "info" || !onCancel) {
    buttons = (
      <Button
        title={confirmText}
        fullWidth
        onPress={onConfirm}
        variant={getConfirmVariant(props.confirmVariant)}
      />
    );
  } else {
    const stacked = responsive.isCompact || responsive.fontScale > 1.1;
    buttons = (
      <View style={[styles.btnRow, stacked && styles.btnStack]}>
        <Button
          title={cancelText}
          style={!stacked && styles.btnRowItem}
          variant="tertiary"
          onPress={onCancel}
        />
        <Button
          title={confirmText}
          style={!stacked && styles.btnRowItem}
          variant={getConfirmVariant(props.confirmVariant)}
          onPress={onConfirm}
        />
      </View>
    );
  }

  return (
    <AppModal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel || onClose || onConfirm}
      statusBarTranslucent>
      <Pressable style={styles.overlay} onPress={handleOverlayPress}>
        <Pressable style={styles.card} accessibilityViewIsModal>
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
      borderRadius: RADIUS.dialog,
      paddingHorizontal: SPACING.lg,
      paddingTop: SPACING.lg,
      paddingBottom: SPACING.lg,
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
      ...TYPOGRAPHY.title2,
      color: theme.textMain,
      textAlign: "center",
      marginTop: SPACING.sm,
    },
    message: {
      ...TYPOGRAPHY.footnote,
      lineHeight: 20,
      color: theme.textSecondary,
      textAlign: "center",
      marginTop: SPACING.sm,
    },
    divider: {
      width: "100%",
      height: SPACING.lg,
    },
    btnRow: {
      flexDirection: "row",
      gap: SPACING.sm,
      width: "100%",
    },
    btnStack: {
      flexDirection: "column-reverse",
    },
    // Lebar sama di baris dua tombol.
    btnRowItem: {
      flex: 1,
    },
  });

export default ConfirmModal;
