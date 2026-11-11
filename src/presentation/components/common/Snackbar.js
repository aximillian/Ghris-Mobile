import React, {useCallback, useEffect, useRef} from "react";
import {View, Text, StyleSheet, Animated, TouchableOpacity} from "react-native";
import {useSafeAreaInsets} from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {SPACING, RADIUS, SHADOWS, CONTROL} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";
import {useAppTheme} from "../../theme/useAppTheme";

const Snackbar = ({
  visible,
  message,
  type = "info",
  duration = 3000,
  onDismiss,
  action,
}) => {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const translateY = useRef(new Animated.Value(160)).current;

  const handleDismiss = useCallback(() => {
    Animated.timing(translateY, {
      toValue: 160,
      duration: 250,
      useNativeDriver: true,
    }).start(() => {
      onDismiss();
    });
  }, [onDismiss, translateY]);

  useEffect(() => {
    if (visible) {
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: true,
        tension: 65,
        friction: 8,
      }).start();

      if (duration > 0) {
        const timer = setTimeout(() => {
          handleDismiss();
        }, duration);

        return () => clearTimeout(timer);
      }
    } else {
      // Slide down
      Animated.timing(translateY, {
        toValue: 160,
        duration: 250,
        useNativeDriver: true,
      }).start();
    }
  }, [duration, handleDismiss, translateY, visible]);

  // Toast (B §8): kartu putih melayang, warna hanya di ikon & garis kiri.
  const getSnackbarConfig = () => {
    switch (type) {
      case "success":
        return {icon: "check-circle", color: theme.success};
      case "error":
        return {icon: "alert-circle", color: theme.error};
      case "warning":
        return {icon: "alert", color: theme.warning};
      case "info":
      default:
        return {icon: "information", color: theme.primaryBlue};
    }
  };

  const config = getSnackbarConfig();

  if (!visible) {
    return null;
  }

  return (
    <Animated.View
      style={[
        styles.container,
        {
          bottom: Math.max(insets.bottom, SPACING.md),
          backgroundColor: theme.backgroundCard,
          borderColor: theme.separator,
          borderLeftColor: config.color,
          transform: [{translateY}],
        },
      ]}>
      <View style={styles.content}>
        <Icon name={config.icon} size={22} color={config.color} />
        <Text
          style={[styles.message, {color: theme.textMain}]}
          numberOfLines={3}>
          {message}
        </Text>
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
          hitSlop={CONTROL.hitSlop}
          style={styles.closeButton}>
          <Icon name="close" size={18} color={theme.textSecondary} />
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    left: SPACING.md,
    right: SPACING.md,
    alignSelf: "center",
    maxWidth: 560,
    minHeight: 56,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.smd,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderLeftWidth: 4,
    justifyContent: "center",
    ...SHADOWS.lg,
    zIndex: 9999,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.smd,
  },
  message: {
    ...TYPOGRAPHY.subheadline,
    flex: 1,
  },
  actionButton: {
    paddingHorizontal: SPACING.xs,
  },
  actionText: {
    ...TYPOGRAPHY.subheadline,
    fontWeight: "600",
  },
  closeButton: {
    padding: SPACING.xs,
  },
});

export default Snackbar;
