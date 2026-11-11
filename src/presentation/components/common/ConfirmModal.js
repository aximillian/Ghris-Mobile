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

// Ikon dalam lingkaran tonal (B §2.4): warna ikon 700 + latar tint 50.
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

/**
 * ConfirmModal — custom styled dialog to replace React Native Alert.alert
 *
 * Props:
 *   visible      boolean
 *   type         'confirm' | 'info' | 'actions'
 *   variant      'error' | 'success' | 'warning' | 'info' | 'confirm' | 'logout' | 'delete'
 *   title        string
 *   message      string
 *   confirmText  string (default 'OK')
 *   cancelText   string (default 'Cancel')
 *   confirmVariant 'primary' | 'destructive' | 'success'
 *   onConfirm    fn
 *   onCancel     fn   (omit → no cancel button, info mode)
 *   actions      [{ text, onPress, variant? }]  (for type='actions')
 */
const ConfirmModal = ({
  visible = false,
  type = "confirm",
  variant,
  title,
  message,
  confirmText = "OK",
  cancelText = "Cancel",
  confirmVariant = "primary",
  onConfirm,
  onCancel,
  onClose,
  actions,
}) => {
  const theme = useAppTheme();
  const s = styles(theme);

  const iconCfg = variant ? ICON_MAP[variant] : null;
  const iconColor = iconCfg
    ? theme[iconCfg.colorKey] ?? theme.primaryBlue
    : theme.primaryBlue;
  const iconBg = iconCfg
    ? theme[iconCfg.bgKey] ?? theme.primaryBlueLight
    : theme.primaryBlueLight;

  const confirmBtnStyle = () => {
    switch (confirmVariant) {
      case "destructive":
        return [s.btn, {backgroundColor: theme.error}];
      case "success":
        return [s.btn, {backgroundColor: theme.success}];
      default:
        return [s.btn, {backgroundColor: theme.primaryBlue}];
    }
  };

  const dismissOnOverlay = type === "info" ? onConfirm : undefined;

  return (
    <AppModal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent>
      <Pressable style={s.overlay} onPress={dismissOnOverlay}>
        <Pressable style={s.card}>
          {/* Icon badge */}
          {iconCfg && (
            <View style={[s.iconCircle, {backgroundColor: iconBg}]}>
              <Icon name={iconCfg.name} size={28} color={iconColor} />
            </View>
          )}

          {title ? (
            <Text style={[s.title, iconCfg ? {marginTop: SPACING.md} : null]}>
              {title}
            </Text>
          ) : null}

          {message ? <Text style={s.message}>{message}</Text> : null}

          <View style={s.divider} />

          {/* Action-sheet mode: stacked buttons */}
          {type === "actions" && Array.isArray(actions) ? (
            <View style={s.actionsCol}>
              {actions.map((action, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={[
                    s.actionRow,
                    action.variant === "cancel" && s.actionRowCancel,
                  ]}
                  activeOpacity={0.7}
                  onPress={() => {
                    onClose && onClose();
                    action.onPress && action.onPress();
                  }}>
                  {action.icon ? (
                    <Icon
                      name={action.icon}
                      size={20}
                      color={
                        action.variant === "destructive"
                          ? theme.error
                          : action.variant === "cancel"
                          ? theme.textSecondary
                          : theme.primaryBlue
                      }
                      style={s.actionIcon}
                    />
                  ) : null}
                  <Text
                    style={[
                      s.actionText,
                      action.variant === "cancel" && s.actionTextCancel,
                      action.variant === "destructive" && {color: theme.error},
                    ]}>
                    {action.text}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          ) : type === "info" || !onCancel ? (
            /* Info mode: single full-width OK button */
            <TouchableOpacity
              style={[s.btn, s.btnFull, {backgroundColor: theme.primaryBlue}]}
              activeOpacity={0.8}
              onPress={onConfirm}>
              <Text style={s.btnText}>{confirmText}</Text>
            </TouchableOpacity>
          ) : (
            /* Confirm mode: Cancel + Confirm row */
            <View style={s.btnRow}>
              <TouchableOpacity
                style={[s.btn, s.btnRowItem, s.btnCancel]}
                activeOpacity={0.7}
                onPress={onCancel}>
                <Text style={[s.btnText, {color: theme.primaryBlue}]}>
                  {cancelText}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[...confirmBtnStyle(), s.btnRowItem]}
                activeOpacity={0.8}
                onPress={onConfirm}>
                <Text style={s.btnText}>{confirmText}</Text>
              </TouchableOpacity>
            </View>
          )}
        </Pressable>
      </Pressable>
    </AppModal>
  );
};

const styles = theme =>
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
    // Tanpa flex di sini dengan sengaja: tombol single-OK (info mode) adalah
    // anak langsung dari `card` (flex-column), bukan dari `btnRow`. Kalau
    // `flex: 1` dibakar di sini, tinggi tombol jadi ikut kena hitungan flex
    // kolom `card` yang auto-height, dan collapse (tombol biru tanpa teks).
    btn: {
      minHeight: 48,
      paddingHorizontal: SPACING.md,
      borderRadius: RADIUS.md,
      alignItems: "center",
      justifyContent: "center",
    },
    // Dipakai tambahan HANYA untuk tombol di dalam `btnRow`, supaya berbagi
    // lebar secara merata (flex-row, bukan flex-column seperti `card`).
    btnRowItem: {
      flex: 1,
    },
    // Cancel = tombol tonal netral (B §8 tersier di dalam dialog).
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
    /* Action-sheet styles */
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
