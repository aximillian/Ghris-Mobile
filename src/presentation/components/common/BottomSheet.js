import React, {useEffect, useRef, useState} from "react";
import {
  View,
  Text,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Animated,
  Easing,
} from "react-native";
import {useSafeAreaInsets} from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import AppModal from "./AppModal";
import {useAppTheme} from "../../theme/useAppTheme";
import {useResponsive} from "../../theme/responsive";
import {useReducedMotion} from "../../hooks/useReducedMotion";
import {SPACING, RADIUS, CONTROL} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";

const OPEN_DURATION = 250;
const CLOSE_DURATION = 200;

// Lembar yang naik dari bawah layar.
// onHidden jalan setelah lembar selesai turun.
function BottomSheet(props) {
  const theme = useAppTheme();
  const layout = useResponsive();
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const styles = createStyles(theme);
  const [mounted, setMounted] = useState(props.visible);
  const progress = useRef(new Animated.Value(0)).current;
  const onHiddenRef = useRef(props.onHidden);
  onHiddenRef.current = props.onHidden;

  const sheetHeight = layout.height * 0.85;
  const showClose = props.showClose !== false;

  // Naikkan lembar saat dibuka, turunkan saat ditutup.
  useEffect(() => {
    // Beri tahu pemakai bahwa lembar sudah turun.
    function finishClose() {
      setMounted(false);
      if (onHiddenRef.current) {
        onHiddenRef.current();
      }
    }

    if (props.visible) {
      setMounted(true);
      if (reducedMotion) {
        progress.setValue(1);
        return;
      }
      Animated.timing(progress, {
        toValue: 1,
        duration: OPEN_DURATION,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
      return;
    }
    if (reducedMotion) {
      progress.setValue(0);
      finishClose();
      return;
    }
    Animated.timing(progress, {
      toValue: 0,
      duration: CLOSE_DURATION,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(finishClose);
  }, [props.visible, reducedMotion, progress]);

  if (!mounted) {
    return null;
  }

  const sheetMotion = {
    transform: [
      {
        translateY: progress.interpolate({
          inputRange: [0, 1],
          outputRange: [sheetHeight, 0],
        }),
      },
    ],
  };

  return (
    <AppModal
      visible={true}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={props.onClose}>
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <Animated.View style={[styles.backdrop, {opacity: progress}]}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={props.onClose}
            accessibilityRole="button"
            accessibilityLabel="Close"
          />
        </Animated.View>
        <Animated.View
          accessibilityViewIsModal
          style={[
            styles.sheet,
            sheetMotion,
            {
              maxWidth: layout.contentMaxWidth,
              maxHeight: sheetHeight,
              paddingBottom: Math.max(insets.bottom, SPACING.md),
            },
          ]}>
          <View style={styles.handle} />
          <View style={[styles.header, !showClose && styles.headerPlain]}>
            <Text accessibilityRole="header" style={styles.title}>
              {props.title}
            </Text>
            {showClose ? (
              <Pressable
                onPress={props.onClose}
                hitSlop={CONTROL.hitSlop}
                accessibilityRole="button"
                accessibilityLabel="Close"
                style={({pressed}) => [
                  styles.close,
                  pressed && {backgroundColor: theme.primaryBlueLight},
                ]}>
                <Icon name="close" size={20} color={theme.textSecondary} />
              </Pressable>
            ) : null}
          </View>
          {props.children}
        </Animated.View>
      </KeyboardAvoidingView>
    </AppModal>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      justifyContent: "flex-end",
      alignItems: "center",
    },
    backdrop: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: theme.overlay,
    },
    sheet: {
      width: "100%",
      flexShrink: 1,
      backgroundColor: theme.backgroundCard,
      borderTopLeftRadius: RADIUS.sheet,
      borderTopRightRadius: RADIUS.sheet,
      overflow: "hidden",
    },
    handle: {
      alignSelf: "center",
      width: 36,
      height: 4,
      borderRadius: RADIUS.full,
      backgroundColor: theme.borderStrong,
      marginTop: SPACING.sm,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: SPACING.md,
      paddingTop: SPACING.md,
      paddingBottom: SPACING.sm,
      gap: SPACING.md,
    },
    // Tanpa tombol tutup: tinggi judul sama.
    headerPlain: {
      minHeight: CONTROL.sheetClose + SPACING.md + SPACING.sm,
    },
    title: {
      ...TYPOGRAPHY.sheetTitle,
      color: theme.textMain,
      flex: 1,
      minWidth: 0,
    },
    // Tombol bulat 32, area sentuh diperluas hitSlop.
    close: {
      width: CONTROL.sheetClose,
      height: CONTROL.sheetClose,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: RADIUS.full,
      backgroundColor: theme.surfaceMuted,
    },
  });

export default BottomSheet;
