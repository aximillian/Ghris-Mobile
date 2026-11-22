import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING, RADIUS} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";

// Lembar pilihan.
function DatePickerColumn(props) {
  const {label, items, onSelect} = props;
  const theme = useAppTheme();

  return (
    <View style={styles.pickerColumn}>
      <Text style={[styles.label, {color: theme.textSecondary}]}>{label}</Text>
      <ScrollView style={styles.scrollView}>
        {items.map(item => (
          <TouchableOpacity
            key={item.value}
            style={[
              styles.pickerItem,
              item.isSelected && {backgroundColor: theme.primaryBlueLight},
              item.isDisabled && styles.disabledItem,
            ]}
            onPress={() => onSelect(item.value)}
            disabled={item.isDisabled}>
            <Text
              style={[
                {color: theme.textMain},
                item.isSelected && {
                  color: theme.primaryHover,
                  fontWeight: TYPOGRAPHY.fontWeight.bold,
                },
                item.isDisabled && {color: theme.textSecondary},
              ]}>
              {item.text}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  pickerColumn: {
    flex: 1,
    marginHorizontal: SPACING.xs,
  },
  label: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    textAlign: "center",
    marginBottom: SPACING.sm,
  },
  scrollView: {
    maxHeight: 200,
  },
  pickerItem: {
    minHeight: 40,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: RADIUS.md,
    marginVertical: 2,
  },
  disabledItem: {
    opacity: 0.3,
  },
});

export default DatePickerColumn;
