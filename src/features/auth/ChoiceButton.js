import React, {useMemo} from "react";
import {Text, StyleSheet, TouchableOpacity} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";

// icon boleh kosong. selected menandai pilihan yang aktif.
function ChoiceButton(props) {
  const selected = props.selected;
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  let iconColor = theme.primaryBlue;
  if (selected) {
    iconColor = theme.onPrimary;
  }

  return (
    <TouchableOpacity
      style={[styles.choice, selected && styles.choiceActive]}
      onPress={props.onPress}
      activeOpacity={0.8}
      accessibilityRole="radio"
      accessibilityState={{selected: selected}}>
      {props.icon ? (
        <Icon name={props.icon} size={20} color={iconColor} />
      ) : null}
      <Text style={[styles.choiceText, selected && styles.choiceTextActive]}>
        {props.label}
      </Text>
    </TouchableOpacity>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    choice: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: SPACING.xs,
      minHeight: 48,
      borderRadius: RADIUS.md,
      borderWidth: 1.5,
      borderColor: theme.border,
      backgroundColor: theme.white,
    },
    choiceActive: {
      backgroundColor: theme.primaryBlue,
      borderColor: theme.primaryBlue,
    },
    choiceText: {
      ...TYPOGRAPHY.subheadline,
      fontWeight: "600",
      color: theme.primaryBlue,
    },
    choiceTextActive: {
      color: theme.onPrimary,
    },
  });

export default ChoiceButton;
