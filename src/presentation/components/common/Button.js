import React from "react";
import {Pressable, Text, StyleSheet, View} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {SPACING, RADIUS, CONTROL} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";
import {useAppTheme} from "../../theme/useAppTheme";
import CircularLoading from "./CircularLoading";
import {useReducedMotion} from "../../hooks/useReducedMotion";
import FieldHint from "./FieldHint";

// Nama jenis lama yang masih dipakai, diarahkan ke jenis baru.
const ALIASES = {
  secondary: "tonal",
  soft: "tonal",
  ghost: "tertiary",
  text: "tertiary",
};

// Warna tiap jenis tombol.
function getPalette(variant, theme) {
  // Outline menjaga aksi sekunder berbeda dari aksi utama yang terisi.
  if (variant === "outline" || variant === "neutral") {
    return {
      background: theme.backgroundCard,
      pressed:
        variant === "neutral"
          ? theme.backgroundSecondary
          : theme.primaryBlueLight,
      foreground: variant === "neutral" ? theme.textMain : theme.primaryBlue,
      border: variant === "neutral" ? theme.borderStrong : theme.primaryBlue,
    };
  }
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
    paddingHorizontal: SPACING.lg,
    text: TYPOGRAPHY.callout,
    icon: 20,
  },
  large: {
    height: CONTROL.height,
    paddingHorizontal: SPACING.lg,
    text: TYPOGRAPHY.callout,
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
  const reducedMotion = useReducedMotion();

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
  const isDisabledFilled = disabled && !loading && !isTextButton;
  const isDisabledText = disabled && !loading && isTextButton;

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
        borderWidth: palette.border ? CONTROL.borderWidth : 0,
        borderColor: isDisabledFilled ? theme.border : palette.border,
        transform: [{scale: state.pressed && !reducedMotion ? 0.98 : 1}],
      },
      isDisabledFilled && {backgroundColor: theme.fill},
      isDisabledText && styles.disabledText,
      fullWidth && styles.fullWidth,
      style,
    ];
  }

  const button = (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      hitSlop={CONTROL.hitSlop}
      accessibilityRole="button"
      accessibilityLabel={props.accessibilityLabel || title}
      accessibilityHint={props.disabledReason || props.accessibilityHint}
      accessibilityState={{disabled: isDisabled, busy: loading}}
      style={getButtonStyle}>
      {loading ? (
        <View style={styles.row}>
          <CircularLoading color={palette.foreground} accessible={false} />
          <Text
            style={[
              styles.text,
              styles.loadingText,
              {fontSize: sizeStyle.text.fontSize, color: palette.foreground},
              textStyle,
            ]}>
            {title}
          </Text>
        </View>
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
  // Alasan nonaktif ditampilkan bersama tombol; loading tetap memakai indikator proses.
  if (disabled && !loading && props.disabledReason) {
    return (
      <View style={[style, fullWidth && styles.fullWidth]}>
        {React.cloneElement(button, {
          style: state => getButtonStyle(state).filter(item => item !== style),
        })}
        <FieldHint disabled disabledReason={props.disabledReason} />
      </View>
    );
  }
  return button;
}

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    justifyContent: "center",
    borderRadius: RADIUS.control,
    paddingVertical: SPACING.sm,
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
    textAlign: "center",
  },
  loadingText: {
    marginLeft: SPACING.sm,
  },
  leftIcon: {
    marginRight: SPACING.sm,
  },
  rightIcon: {
    marginLeft: SPACING.sm,
  },
});

export default Button;
