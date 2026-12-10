import React, {useState} from "react";
import {View, Text, StyleSheet} from "react-native";
import SelectField from "../../presentation/components/common/SelectField";
import MultiDatePicker from "../../presentation/components/common/MultiDatePicker";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {formatDayChip, formatDayCount} from "./leaveFormat";

function LeaveDatesField(props) {
  const theme = useAppTheme();
  const [showPicker, setShowPicker] = useState(false);
  const days = props.days;
  return (
    <View style={styles.group} ref={props.fieldRef} collapsable={false}>
      <SelectField
        label="Dates"
        required
        value={days.length ? `${formatDayCount(days.length)} selected` : ""}
        placeholder="Pick your days"
        icon="calendar-blank-outline"
        hint="Up to 7 days back"
        error={props.error}
        disabled={props.isSending}
        expanded={showPicker}
        onPress={() => setShowPicker(true)}
        style={styles.selector}
      />
      {days.length ? (
        <View style={styles.chips}>
          {days.map(day => (
            <View
              key={day}
              style={[styles.chip, {backgroundColor: theme.primaryBlueLight}]}>
              <Text style={[styles.chipText, {color: theme.primaryBlue}]}>
                {formatDayChip(day)}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
      <MultiDatePicker
        visible={showPicker && !props.isSending}
        selectedDates={days}
        minimumDate={props.minDate}
        onConfirm={picked => {
          if (!props.isSending) {
            props.onChange(picked);
          }
          setShowPicker(false);
        }}
        onCancel={() => setShowPicker(false)}
      />
    </View>
  );
}
const styles = StyleSheet.create({
  group: {marginBottom: SPACING.md},
  selector: {marginBottom: 0},
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },
  chip: {
    borderRadius: RADIUS.badge,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.sm,
  },
  chipText: {...TYPOGRAPHY.footnote},
});
export default LeaveDatesField;
