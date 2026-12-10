import React, {useCallback, useEffect, useRef} from "react";
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Easing,
  TouchableOpacity,
} from "react-native";
import {useSafeAreaInsets} from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {
  SPACING,
  RADIUS,
  SHADOWS,
  CONTROL,
  SCREEN_MARGIN,
} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";
import {useAppTheme} from "../../theme/useAppTheme";
import {useReducedMotion} from "../../hooks/useReducedMotion";

// Ikon dan warna garis kiri untuk tiap jenis pesan.
function getSnackbarConfig(type, theme) {
  if (type === "success") {
    return {icon: "check-circle", color: theme.success};
  }
  if (type === "error") {
    return {icon: "alert-circle", color: theme.error};
  }
  if (type === "warning") {
    return {icon: "alert", color: theme.warning};
  }
  return {icon: "information", color: theme.primaryBlue};
}

// Pesan singkat di bawah layar.
function Snackbar(props) {
  const {visible, message, onDismiss, action} = props;
  let type = "info";
  if (props.type) {
    type = props.type;
  }
  let duration = props.duration;
  if (duration === undefined) {
    duration = 3000;
  }
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const translateY = useRef(new Animated.Value(160)).current;
  const reducedMotion = useReducedMotion();

  // Geser pesan ke bawah lalu tutup.
  const handleDismiss = useCallback(() => {
    Animated.timing(translateY, {
      toValue: 160,
      duration: reducedMotion ? 0 : 150,
      useNativeDriver: true,
    }).start(() => {
      onDismiss();
    });
  }, [onDismiss, reducedMotion, translateY]);

  // Munculkan lalu tutup sendiri.
  useEffect(() => {
    if (visible) {
      Animated.timing(translateY, {
        toValue: 0,
        duration: reducedMotion ? 0 : 200,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();

      if (duration > 0) {
        const timer = setTimeout(() => {
          handleDismiss();
        }, duration);

        return () => clearTimeout(timer);
      }
    } else {
      // Geser turun keluar layar.
      Animated.timing(translateY, {
        toValue: 160,
        duration: reducedMotion ? 0 : 150,
        useNativeDriver: true,
      }).start();
    }
  }, [duration, handleDismiss, reducedMotion, translateY, visible]);

  const config = getSnackbarConfig(type, theme);

  if (!visible) {
    return null;
  }

  return (
    <Animated.View
      accessibilityLiveRegion="polite"
      style={[
        styles.container,
        {
          bottom: Math.max(insets.bottom, SPACING.md),
          backgroundColor: theme.backgroundCard,
          borderColor: theme.separator,
          borderLeftColor: config.color,
          transform: [{translateY: translateY}],
        },
      ]}>
      <View style={styles.content}>
        <Icon name={config.icon} size={22} color={config.color} />
        <Text style={[styles.message, {color: theme.textMain}]}>{message}</Text>
        {action && (
          <TouchableOpacity
            onPress={action.onPress}
            hitSlop={CONTROL.hitSlop}
            style={styles.actionButton}>
            <Text style={[styles.actionText, {color: theme.primaryBlue}]}>
              {action.label}
            </Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          onPress={handleDismiss}
          accessibilityRole="button"
          accessibilityLabel="Dismiss message"
          hitSlop={CONTROL.hitSlop}
          style={styles.closeButton}>
          <Icon name="close" size={18} color={theme.textSecondary} />
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    left: SCREEN_MARGIN,
    right: SCREEN_MARGIN,
    alignSelf: "center",
    maxWidth: 560,
    minHeight: 56,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.tile,
    borderWidth: 1,
    borderLeftWidth: 4,
    justifyContent: "center",
    ...SHADOWS.sm,
    zIndex: 9999,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
  },
  message: {
    ...TYPOGRAPHY.subheadline,
    flex: 1,
  },
  actionButton: {
    paddingHorizontal: SPACING.sm,
  },
  actionText: {
    ...TYPOGRAPHY.subheadline,
    fontWeight: "600",
  },
  closeButton: {
    padding: SPACING.sm,
  },
});

export default Snackbar;
