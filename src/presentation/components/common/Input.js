import React, {useState} from "react";
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {SPACING, RADIUS, CONTROL} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";
import {useAppTheme} from "../../theme/useAppTheme";

// Kolom isian.
function Input(props) {
  const {
    label,
    error,
    leftIcon,
    rightIcon,
    onRightIconPress,
    required,
    style,
    onFocus,
    onBlur,
    editable,
    ...inputProps
  } = props;
  const isEditable = editable !== false;
  const theme = useAppTheme();
  const [isFocused, setIsFocused] = useState(false);

  // Warna garis kolom.
  let borderColor = theme.borderColor;
  if (error) {
    borderColor = theme.errorColor;
  } else if (isFocused) {
    borderColor = theme.primaryBlue;
  }

  let backgroundColor = theme.fill;
  if (isEditable) {
    backgroundColor = theme.white;
  }

  let leftIconColor = theme.textTertiary;
  if (isFocused) {
    leftIconColor = theme.primaryBlue;
  }

  // Tandai kolom sedang diketik.
  function handleFocus(e) {
    setIsFocused(true);
    if (onFocus) {
      onFocus(e);
    }
  }

  // Tandai kolom selesai diketik.
  function handleBlur(e) {
    setIsFocused(false);
    if (onBlur) {
      onBlur(e);
    }
  }

  return (
    <View style={styles.container}>
      {label && (
        <Text style={[styles.label, {color: theme.textBody}]}>
          {label}
          {required && <Text style={{color: theme.errorColor}}> *</Text>}
        </Text>
      )}
      <View
        style={[
          styles.inputContainer,
          {
            backgroundColor: backgroundColor,
            borderColor: borderColor,
          },
          isFocused && !error && {borderWidth: 1.5},
        ]}>
        {leftIcon && (
          <Icon
            name={leftIcon}
            size={20}
            color={leftIconColor}
            style={styles.leftIcon}
          />
        )}
        <TextInput
          style={[styles.input, {color: theme.textMain}, style]}
          placeholderTextColor={theme.textTertiary}
          selectionColor={theme.primaryBlue}
          editable={isEditable}
          onFocus={handleFocus}
          onBlur={handleBlur}
          {...inputProps}
        />

        {rightIcon && (
          <TouchableOpacity
            onPress={onRightIconPress}
            hitSlop={CONTROL.hitSlop}
            style={styles.rightIconContainer}>
            <Icon name={rightIcon} size={20} color={theme.textSecondary} />
          </TouchableOpacity>
        )}
      </View>
      {error && (
        <Text style={[styles.errorText, {color: theme.errorColor}]}>
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.md,
  },
  label: {
    ...TYPOGRAPHY.subheadline,
    marginBottom: SPACING.sm,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: CONTROL.height,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.smd,
    borderWidth: 1,
  },
  leftIcon: {
    marginRight: SPACING.sm,
  },
  input: {
    flex: 1,
    fontSize: TYPOGRAPHY.callout.fontSize,
    paddingVertical: SPACING.smd,
  },
  rightIconContainer: {
    padding: SPACING.xs,
  },
  errorText: {
    ...TYPOGRAPHY.footnote,
    marginTop: SPACING.xs,
  },
});

export default Input;
