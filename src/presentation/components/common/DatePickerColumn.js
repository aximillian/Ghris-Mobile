import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING, RADIUS, CONTROL} from "../../theme/spacing";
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
            disabled={item.isDisabled}
            accessibilityRole="radio"
            accessibilityLabel={`${label}, ${item.text}`}
            accessibilityState={{
              selected: item.isSelected === true,
              disabled: item.isDisabled === true,
            }}>
            <Text
              style={[
                {color: theme.textMain},
                item.isSelected && {
                  color: theme.primaryHover,
                  fontWeight: "700",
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
    marginHorizontal: SPACING.sm,
  },
  label: {
    ...TYPOGRAPHY.footnote,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: SPACING.sm,
  },
  scrollView: {
    maxHeight: 200,
  },
  pickerItem: {
    minHeight: CONTROL.field,
    paddingVertical: SPACING.sm,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: RADIUS.control,
    marginVertical: 0,
  },
  disabledItem: {
    opacity: 0.6,
  },
});

export default DatePickerColumn;
