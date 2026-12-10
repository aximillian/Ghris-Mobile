import React, {forwardRef, useState} from "react";
import {View, TextInput, Pressable, StyleSheet} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {SPACING} from "../../theme/spacing";
import {useAppTheme} from "../../theme/useAppTheme";
import {getFieldStyles} from "../../theme/fieldStyles";
import FieldLabel from "./FieldLabel";
import FieldHint from "./FieldHint";

const PASSWORD_ICONS = ["eye", "eye-off", "eye-outline", "eye-off-outline"];

// Kolom isian dengan label, ikon, dan pesan di bawahnya.
function Input(props, ref) {
  const {
    label,
    error,
    leftIcon,
    rightIcon,
    onRightIconPress,
    required,
    optional,
    helperText,
    rightIconLabel,
    style,
    containerStyle,
    controlStyle,
    onFocus,
    onBlur,
    editable,
    disabled,
    readOnly,
    disabledReason,
    multiline,
    accessibilityLabel,
    accessibilityHint,
    ...inputProps
  } = props;
  const theme = useAppTheme();
  const [isFocused, setIsFocused] = useState(false);

  const unavailable = disabled === true || editable === false;
  const isReadOnly = readOnly === true;
  const locked = unavailable || isReadOnly;
  const field = getFieldStyles(theme, {
    disabled: unavailable,
    readOnly: isReadOnly,
    error: error,
    focused: isFocused && !locked,
  });

  let iconColor = theme.textSecondary;
  if (error) {
    iconColor = theme.errorColor;
  } else if (isFocused && !locked) {
    iconColor = theme.primaryBlue;
  }

  // Ikon mata hanya tampil bila password sudah terisi.
  let actionIcon = rightIcon;
  let actionLabel = rightIconLabel || "Toggle visibility";
  if (PASSWORD_ICONS.includes(rightIcon)) {
    actionIcon = null;
    if (props.value) {
      actionIcon = props.secureTextEntry ? "eye-off-outline" : "eye-outline";
    }
    if (!rightIconLabel) {
      actionLabel = props.secureTextEntry ? "Show password" : "Hide password";
    }
  }

  // Teks bantu untuk pembaca layar.
  let hintForReader = accessibilityHint || helperText;
  if (isReadOnly) {
    hintForReader = "Read-only";
  }
  if (unavailable && disabledReason) {
    hintForReader = disabledReason;
  }
  if (error) {
    hintForReader = error;
  }

  let hintText = helperText;
  if (isReadOnly && !helperText) {
    hintText = "Read-only";
  }

  // Simpan keadaan fokus lalu teruskan ke layar.
  function handleFocus(event) {
    setIsFocused(true);
    if (onFocus) {
      onFocus(event);
    }
  }

  // Hapus keadaan fokus lalu teruskan ke layar.
  function handleBlur(event) {
    setIsFocused(false);
    if (onBlur) {
      onBlur(event);
    }
  }

  const canPressIcon = !locked && Boolean(onRightIconPress);

  return (
    <View style={[field.group, containerStyle]}>
      <FieldLabel label={label} required={required} optional={optional} />
      <View style={[field.control, multiline && field.multiline, controlStyle]}>
        {leftIcon ? (
          <Icon
            name={leftIcon}
            size={20}
            color={iconColor}
            style={multiline && styles.multilineIcon}
          />
        ) : null}
        <TextInput
          {...inputProps}
          ref={ref}
          style={[field.value, multiline && field.multilineValue, style]}
          placeholderTextColor={theme.textSecondary}
          selectionColor={theme.primaryBlue}
          editable={!locked}
          multiline={multiline}
          textAlignVertical={multiline ? "top" : "center"}
          onFocus={handleFocus}
          onBlur={handleBlur}
          accessibilityLabel={accessibilityLabel || label || props.placeholder}
          accessibilityHint={hintForReader}
          accessibilityState={{disabled: locked}}
        />
        {actionIcon ? (
          <Pressable
            onPress={onRightIconPress}
            disabled={!canPressIcon}
            accessibilityRole="button"
            accessibilityLabel={actionLabel}
            accessibilityState={{disabled: !canPressIcon}}
            style={({pressed}) => [
              styles.iconButton,
              multiline && styles.multilineIcon,
              pressed &&
                canPressIcon && {backgroundColor: theme.primaryBlueLight},
            ]}>
            <Icon name={actionIcon} size={20} color={theme.textSecondary} />
          </Pressable>
        ) : null}
        {!actionIcon && locked ? (
          <Icon
            name="lock-outline"
            size={18}
            color={theme.textSecondary}
            style={multiline && styles.multilineIcon}
          />
        ) : null}
      </View>
      <FieldHint
        error={error}
        hint={hintText}
        disabled={unavailable}
        disabledReason={disabledReason}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  iconButton: {
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  multilineIcon: {marginTop: SPACING.sm},
});

export default forwardRef(Input);
