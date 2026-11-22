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

// Nama jenis lama yang masih dipakai, diarahkan ke jenis baru.
const ALIASES = {secondary: "tonal", outline: "tonal", text: "tertiary"};

// Warna tiap jenis tombol.
function getPalette(variant, theme) {
  // Aksi kedua: latar biru muda.
  if (variant === "tonal") {
    return {
      background: theme.primaryBlueLight,
      pressed: theme.primaryTonalPressed,
      foreground: theme.primaryHover,
    };
  }
  // Tanpa latar, contoh Cancel.
  if (variant === "tertiary") {
    return {
      background: "transparent",
      pressed: theme.backgroundSecondary,
      foreground: theme.primaryBlue,
    };
  }
  // Tanpa latar dengan teks merah, contoh Discard.
  if (variant === "dangerTertiary") {
    return {
      background: "transparent",
      pressed: theme.errorLight,
      foreground: theme.errorColor,
    };
  }
  // Merah penuh, untuk aksi berbahaya di dalam dialog.
  if (variant === "danger") {
    return {
      background: theme.errorColor,
      pressed: theme.errorPressed,
      foreground: theme.onPrimary,
    };
  }
  // Merah muda, untuk aksi berbahaya di luar dialog.
  if (variant === "dangerTonal") {
    return {
      background: theme.errorLight,
      pressed: theme.errorBorder,
      foreground: theme.errorColor,
    };
  }
  // Hijau, contoh Approve.
  if (variant === "success") {
    return {
      background: theme.success,
      pressed: theme.successHover,
      foreground: theme.onPrimary,
    };
  }
  // Aksi utama: biru penuh.
  return {
    background: theme.primaryBlue,
    pressed: theme.primaryHover,
    foreground: theme.onPrimary,
  };
}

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

// Tombol.
function Button(props) {
  const {title, onPress, leftIcon, rightIcon, style, textStyle} = props;
  const disabled = props.disabled === true;
  const loading = props.loading === true;
  const fullWidth = props.fullWidth === true;
  const theme = useAppTheme();

  let variant = "primary";
  if (props.variant) {
    variant = props.variant;
  }
  if (ALIASES[variant]) {
    variant = ALIASES[variant];
  }
  const palette = getPalette(variant, theme);

  let sizeStyle = SIZES.medium;
  if (props.size && SIZES[props.size]) {
    sizeStyle = SIZES[props.size];
  }

  const isDisabled = disabled || loading;
  // Tombol tanpa latar tetap tanpa latar saat nonaktif.
  const isTextButton = variant === "tertiary" || variant === "dangerTertiary";
  const isDisabledFilled = isDisabled && !isTextButton;
  const isDisabledText = isDisabled && isTextButton;

  let foreground = palette.foreground;
  if (isDisabledFilled) {
    foreground = theme.textTertiary;
  }

  // Susun style tombol. Warna latar berubah saat ditekan.
  function getButtonStyle(state) {
    let backgroundColor = palette.background;
    if (state.pressed) {
      backgroundColor = palette.pressed;
    }
    return [
      styles.button,
      {
        minHeight: sizeStyle.height,
        paddingHorizontal: sizeStyle.paddingHorizontal,
        backgroundColor: backgroundColor,
      },
      isDisabledFilled && {backgroundColor: theme.fill},
      isDisabledText && styles.disabledText,
      fullWidth && styles.fullWidth,
      style,
    ];
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{disabled: isDisabled, busy: loading}}
      style={getButtonStyle}>
      {loading ? (
        <ActivityIndicator color={palette.foreground} />
      ) : (
        <View style={styles.row}>
          {leftIcon && (
            <Icon
              name={leftIcon}
              size={sizeStyle.icon}
              color={foreground}
              style={styles.leftIcon}
            />
          )}
          <Text
            numberOfLines={1}
            style={[
              styles.text,
              {fontSize: sizeStyle.text.fontSize, color: foreground},
              textStyle,
            ]}>
            {title}
          </Text>
          {rightIcon && (
            <Icon
              name={rightIcon}
              size={sizeStyle.icon}
              color={foreground}
              style={styles.rightIcon}
            />
          )}
        </View>
      )}
    </Pressable>
  );
}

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
