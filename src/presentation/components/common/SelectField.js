import React, {forwardRef} from "react";
import {View, Text, Pressable} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {useAppTheme} from "../../theme/useAppTheme";
import {getFieldStyles} from "../../theme/fieldStyles";
import FieldLabel from "./FieldLabel";
import FieldHint from "./FieldHint";

// Kolom pilihan yang tampil sama dengan Input.
function SelectField(props, ref) {
  const theme = useAppTheme();
  const disabled = props.disabled === true;
  const readOnly = props.readOnly === true || !props.onPress;
  const locked = disabled || readOnly;
  const expanded = props.expanded === true;
  const styles = getFieldStyles(theme, {
    disabled: disabled,
    readOnly: readOnly,
    error: props.error,
    focused: expanded && !locked,
  });

  const hasValue =
    props.value !== undefined && props.value !== null && props.value !== "";
  let text = props.placeholder;
  if (hasValue) {
    text = String(props.value);
  }

  let arrowIcon = "chevron-down";
  if (props.icon) {
    arrowIcon = props.icon;
  }
  if (locked) {
    arrowIcon = "lock-outline";
  }

  // Teks bantu untuk pembaca layar.
  let readerLabel = text;
  if (props.label) {
    readerLabel = `${props.label}, ${text}`;
  }
  let readerHint = props.error || props.accessibilityHint || "Open choices";
  if (locked) {
    readerHint = props.disabledReason || props.hint;
  }

  return (
    <View ref={ref} collapsable={false} style={[styles.group, props.style]}>
      <FieldLabel
        label={props.label}
        required={props.required}
        optional={props.optional}
      />
      <Pressable
        disabled={locked}
        onPress={props.onPress}
        accessibilityRole={readOnly ? "text" : "button"}
        accessibilityLabel={readerLabel}
        accessibilityHint={readerHint}
        accessibilityState={{disabled: locked, expanded: !locked && expanded}}
        style={({pressed}) => [
          styles.control,
          pressed && !locked && {backgroundColor: theme.primaryBlueLight},
          props.controlStyle,
        ]}>
        {props.leftIcon ? (
          <Icon
            name={props.leftIcon}
            size={20}
            color={props.error ? theme.errorColor : theme.textSecondary}
          />
        ) : null}
        <Text style={[styles.value, !hasValue && {color: theme.textSecondary}]}>
          {text}
        </Text>
        <Icon
          name={arrowIcon}
          size={20}
          color={locked ? theme.textSecondary : theme.textMain}
        />
      </Pressable>
      <FieldHint
        error={props.error}
        hint={props.hint}
        disabled={disabled}
        disabledReason={props.disabledReason}
      />
    </View>
  );
}

export default forwardRef(SelectField);
