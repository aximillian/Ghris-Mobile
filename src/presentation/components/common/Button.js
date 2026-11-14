import React from "react";
import {
  Pressable,
  Text,
  StyleSheet,
  ActivityIndicator,
  View,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {SPACING, RADIUS, CONTROL} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";
import {useAppTheme} from "../../theme/useAppTheme";

// Hierarki tombol (UI-GUIDELINES B §8):
//   primary     — aksi utama (Submit, Save, Login): biru terisi
//   tonal       — aksi sekunder: latar primary 50, teks primary 600
//   tertiary    — tanpa latar (Cancel)
//   dangerTertiary — destruktif ringan tanpa latar, teks merah (Discard draf)
//   danger      — destruktif dalam konfirmasi: merah terisi
//   dangerTonal — destruktif di luar dialog: latar merah muda, teks merah
//   success     — Approve / Activate: hijau 700, teks putih
// Alias lama: 'secondary' & 'outline' -> tonal, 'text' -> tertiary.
const ALIASES = {secondary: "tonal", outline: "tonal", text: "tertiary"};

const getPalette = (variant, theme) => {
  switch (variant) {
    case "tonal":
      return {
        bg: theme.primaryBlueLight,
        pressed: theme.primaryTonalPressed,
        fg: theme.primaryHover,
      };
    case "tertiary":
      return {
        bg: "transparent",
        pressed: theme.backgroundSecondary,
        fg: theme.primaryBlue,
      };
    case "dangerTertiary":
      return {
        bg: "transparent",
        pressed: theme.errorLight,
        fg: theme.errorColor,
      };
    case "danger":
      return {
        bg: theme.errorColor,
        pressed: theme.errorPressed,
        fg: theme.onPrimary,
      };
    case "dangerTonal":
      return {
        bg: theme.errorLight,
        pressed: theme.errorBorder,
        fg: theme.errorColor,
      };
    case "success":
      return {
        bg: theme.success,
        pressed: theme.successHover,
        fg: theme.onPrimary,
      };
    default:
      return {
        bg: theme.primaryBlue,
        pressed: theme.primaryHover,
        fg: theme.onPrimary,
      };
  }
};

const SIZES = {
  small: {
    height: CONTROL.heightSm,
    paddingHorizontal: SPACING.md,
    text: TYPOGRAPHY.subheadline,
    icon: 18,
  },
  medium: {
    height: CONTROL.height,
    paddingHorizontal: SPACING.mlg,
    text: TYPOGRAPHY.headline,
    icon: 20,
  },
  large: {
    height: CONTROL.heightLg,
    paddingHorizontal: SPACING.lg,
    text: TYPOGRAPHY.headline,
    icon: 22,
  },
};

const Button = ({
  title,
  onPress,
  variant = "primary",
  size = "medium",
  disabled = false,
  loading = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  style,
  textStyle,
}) => {
  const theme = useAppTheme();
  const v = ALIASES[variant] || variant;
  const palette = getPalette(v, theme);
  const sz = SIZES[size] || SIZES.medium;
  const isDisabled = disabled || loading;
  // Tombol teks tanpa latar tetap tanpa latar saat nonaktif.
  const isTextButton = v === "tertiary" || v === "dangerTertiary";
  const fg = isDisabled && !isTextButton ? theme.textTertiary : palette.fg;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{disabled: isDisabled, busy: loading}}
      style={({pressed}) => [
        styles.button,
        {
          minHeight: sz.height,
          paddingHorizontal: sz.paddingHorizontal,
          backgroundColor: pressed ? palette.pressed : palette.bg,
        },
        isDisabled && !isTextButton && {backgroundColor: theme.fill},
        isDisabled && isTextButton && styles.disabledText,
        fullWidth && styles.fullWidth,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={palette.fg} />
      ) : (
        <View style={styles.row}>
          {leftIcon && (
            <Icon
              name={leftIcon}
              size={sz.icon}
              color={fg}
              style={styles.leftIcon}
            />
          )}
          <Text
            numberOfLines={1}
            style={[
              styles.text,
              {fontSize: sz.text.fontSize, color: fg},
              textStyle,
            ]}>
            {title}
          </Text>
          {rightIcon && (
            <Icon
              name={rightIcon}
              size={sz.icon}
              color={fg}
              style={styles.rightIcon}
            />
          )}
        </View>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    justifyContent: "center",
    borderRadius: RADIUS.md,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  fullWidth: {
    alignSelf: "stretch",
  },
  disabledText: {
    opacity: 0.5,
  },
  text: {
    fontWeight: "600",
    flexShrink: 1,
  },
  leftIcon: {
    marginRight: SPACING.sm,
  },
  rightIcon: {
    marginLeft: SPACING.sm,
  },
});

export default Button;
