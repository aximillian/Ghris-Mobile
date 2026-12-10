import React, {useMemo} from "react";
import {Text, StyleSheet, Pressable} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS, CONTROL} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";

// Tombol pilihan skor; ikon boleh kosong.
function ChoiceButton(props) {
  const selected = props.selected;
  const disabled = props.disabled === true;
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  let iconColor = theme.primaryBlue;
  if (selected) {
    iconColor = theme.onPrimary;
  }
  if (disabled) {
    iconColor = theme.textSecondary;
  }

  return (
    <Pressable
      style={({pressed}) => [
        styles.choice,
        selected && styles.choiceActive,
        disabled && {
          backgroundColor: theme.fill,
          borderColor: theme.border,
        },
        pressed && !disabled && {opacity: 0.75},
      ]}
      onPress={props.onPress}
      disabled={disabled}
      accessibilityRole="radio"
      accessibilityState={{selected: selected, disabled: disabled}}>
      {props.icon ? (
        <Icon name={props.icon} size={20} color={iconColor} />
      ) : null}
      <Text
        style={[
          styles.choiceText,
          selected && styles.choiceTextActive,
          disabled && {color: theme.textSecondary},
        ]}>
        {props.label}
      </Text>
    </Pressable>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    choice: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: SPACING.sm,
      minHeight: CONTROL.field,
      padding: SPACING.sm,
      minWidth: 0,
      borderRadius: RADIUS.control,
      borderWidth: 1,
      borderColor: theme.border,
      backgroundColor: theme.white,
    },
    choiceActive: {
      borderWidth: 1.5,
      backgroundColor: theme.primaryBlue,
      borderColor: theme.primaryBlue,
    },
    choiceText: {
      ...TYPOGRAPHY.subheadline,
      flexShrink: 1,
      textAlign: "center",
      fontWeight: "600",
      color: theme.primaryBlue,
    },
    choiceTextActive: {
      color: theme.onPrimary,
    },
  });

export default ChoiceButton;
