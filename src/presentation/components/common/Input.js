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

// Input (UI-GUIDELINES B §8): latar putih, border neutral 200, radius md,
// fokus = border primary; error = border + teks bantu danger. Label di atas.
const Input = ({
  label,
  error,
  leftIcon,
  rightIcon,
  onRightIconPress,
  required = false,
  style,
  onFocus,
  onBlur,
  editable = true,
  ...props
}) => {
  const theme = useAppTheme();
  const [focused, setFocused] = useState(false);

  const borderColor = error
    ? theme.errorColor
    : focused
    ? theme.primaryBlue
    : theme.borderColor;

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
            backgroundColor: editable ? theme.white : theme.fill,
            borderColor,
          },
          focused && !error && {borderWidth: 1.5},
        ]}>
        {leftIcon && (
          <Icon
            name={leftIcon}
            size={20}
            color={focused ? theme.primaryBlue : theme.textTertiary}
            style={styles.leftIcon}
          />
        )}
        <TextInput
          style={[styles.input, {color: theme.textMain}, style]}
          placeholderTextColor={theme.textTertiary}
          selectionColor={theme.primaryBlue}
          editable={editable}
          onFocus={e => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={e => {
            setFocused(false);
            onBlur?.(e);
          }}
          {...props}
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
};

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
