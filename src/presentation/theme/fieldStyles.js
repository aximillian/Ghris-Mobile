import {SPACING, RADIUS, CONTROL} from "./spacing";
import {TYPOGRAPHY} from "./typography";

// Warna garis field menurut keadaannya.
function borderColorOf(theme, state) {
  if (state.error) {
    return theme.errorColor;
  }
  if (state.focused && !state.disabled && !state.readOnly) {
    return theme.primaryBlue;
  }
  return theme.borderStrong;
}

// Warna latar field menurut keadaannya.
function backgroundOf(theme, state) {
  if (state.disabled) {
    return theme.fill;
  }
  if (state.readOnly) {
    return theme.backgroundSecondary;
  }
  return theme.backgroundCard;
}

// Gaya field bersama untuk Input dan SelectField.
export function getFieldStyles(theme, state) {
  let borderWidth = CONTROL.borderWidth;
  if (state.error || state.focused) {
    borderWidth = 1.5;
  }
  let valueColor = theme.textMain;
  if (state.disabled) {
    valueColor = theme.textSecondary;
  }

  return {
    group: {marginBottom: SPACING.md, minWidth: 0},
    control: {
      minHeight: CONTROL.field,
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.sm,
      paddingHorizontal: SPACING.md,
      borderRadius: RADIUS.control,
      borderWidth: borderWidth,
      borderColor: borderColorOf(theme, state),
      backgroundColor: backgroundOf(theme, state),
    },
    value: {
      ...TYPOGRAPHY.callout,
      color: valueColor,
      flex: 1,
      minWidth: 0,
      flexShrink: 1,
      textAlign: "left",
      paddingVertical: SPACING.sm,
    },
    multiline: {minHeight: 140, alignItems: "flex-start"},
    multilineValue: {minHeight: 116, textAlignVertical: "top"},
  };
}

// Dua field berdampingan ditumpuk di layar sempit atau huruf besar.
export function shouldStackFields(layout) {
  return layout.isCompact || layout.fontScale > 1.15;
}

export const FIELD_LAYOUT = {
  stack: {flexDirection: "column"},
  stackReverse: {flexDirection: "column-reverse"},
  stackedChild: {flex: 0, alignSelf: "stretch"},
};
