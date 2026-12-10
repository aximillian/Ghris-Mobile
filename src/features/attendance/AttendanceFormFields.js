import SelectField from "../../presentation/components/common/SelectField";
import {useResponsive} from "../../presentation/theme/responsive";
import {shouldStackFields} from "../../presentation/theme/fieldStyles";
import React, {useState, useMemo} from "react";
import {View, Text, StyleSheet} from "react-native";
import Input from "../../presentation/components/common/Input";
import CustomDatePicker from "../../presentation/components/common/CustomDatePicker";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {
  toDateKey,
  fromDateKey,
  toTimeKey,
  fromTimeKey,
  earliestWorkDay,
  formatWorkDate,
  minutesBetween,
  formatDuration,
} from "./attendanceFormat";

// Isian form laporan kerja.
function AttendanceFormFields(props) {
  const form = props.form;
  const stacked = shouldStackFields(useResponsive());
  const fieldErrors = props.fieldErrors;
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  // Kolom yang sedang dipilih.
  const [pickerField, setPickerField] = useState(null);

  // Pengaturan pemilih tanggal atau jam.
  function pickerProps() {
    if (pickerField === "startTime" || pickerField === "endTime") {
      return {mode: "time", date: fromTimeKey(form[pickerField])};
    }
    const settings = {mode: "date", date: fromDateKey(form[pickerField])};
    if (pickerField === "workDate") {
      settings.minimumDate = earliestWorkDay(props.today);
      settings.maximumDate = props.today;
    }
    if (pickerField === "taskReceived") {
      settings.maximumDate = fromDateKey(form.workDate);
    }
    if (pickerField === "taskDue") {
      settings.minimumDate = fromDateKey(form.taskReceived);
    }
    return settings;
  }

  // Simpan tanggal atau jam yang dipilih ke kolomnya.
  function handlePicked(value) {
    if (props.isSending) {
      return;
    }
    const field = pickerField;
    setPickerField(null);
    if (field === "startTime" || field === "endTime") {
      props.onChangeField(field, toTimeKey(value));
    } else {
      props.onChangeField(field, toDateKey(value));
    }
  }

  // Label, hint, ikon, fokus, dan state disabled sama dengan Input.
  function renderSelector(label, field, value, errorKey) {
    const isTime = field === "startTime" || field === "endTime";
    return (
      <SelectField
        ref={props.fieldRef(errorKey)}
        label={label}
        value={value}
        required
        icon={isTime ? "clock-outline" : "calendar-blank-outline"}
        error={fieldErrors[errorKey]}
        hint={field === "workDate" ? "Up to 3 days back" : undefined}
        disabled={props.isSending}
        expanded={pickerField === field}
        onPress={() => setPickerField(field)}
      />
    );
  }

  const totalMinutes = minutesBetween(form.startTime, form.endTime);

  return (
    <>
      {renderSelector(
        "Work date",
        "workDate",
        formatWorkDate(form.workDate),
        "AttendanceWorkDate",
      )}

      <View style={[styles.pair, stacked && styles.pairStacked]}>
        <View style={[styles.flex, stacked && styles.stackedField]}>
          {renderSelector(
            "Start time",
            "startTime",
            form.startTime,
            "AttendanceStartTime",
          )}
        </View>
        <View style={[styles.flex, stacked && styles.stackedField]}>
          {renderSelector(
            "End time",
            "endTime",
            form.endTime,
            "AttendanceEndTime",
          )}
        </View>
      </View>
      {totalMinutes > 0 && (
        <Text style={styles.hintAbove}>
          Total {formatDuration(totalMinutes)}
        </Text>
      )}

      <Input
        ref={props.fieldRef("AttendanceActivity")}
        required
        label="What did you work on?"
        placeholder="One task per line"
        value={form.activity}
        onChangeText={text => props.onChangeField("activity", text)}
        error={fieldErrors.AttendanceActivity}
        style={styles.textArea}
        multiline
        numberOfLines={4}
        textAlignVertical="top"
        editable={!props.isSending}
      />

      <View style={[styles.pair, stacked && styles.pairStacked]}>
        <View style={[styles.flex, stacked && styles.stackedField]}>
          {renderSelector(
            "Task received",
            "taskReceived",
            formatWorkDate(form.taskReceived),
            "AttendanceDateTaskReceived",
          )}
        </View>
        <View style={[styles.flex, stacked && styles.stackedField]}>
          {renderSelector(
            "Due date",
            "taskDue",
            formatWorkDate(form.taskDue),
            "AttendanceTaskDueDate",
          )}
        </View>
      </View>

      {pickerField !== null && (
        <CustomDatePicker
          visible={pickerField !== null && !props.isSending}
          {...pickerProps()}
          onConfirm={handlePicked}
          onCancel={() => setPickerField(null)}
        />
      )}
    </>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    flex: {
      flexGrow: 1,
      flexBasis: 0,
      minWidth: 0,
      alignSelf: "stretch",
    },
    pair: {flexDirection: "row", gap: SPACING.md, alignItems: "flex-start"},
    stackedField: {flexGrow: 0, flexBasis: "auto", width: "100%"},
    pairStacked: {flexDirection: "column", gap: 0},
    hintAbove: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
      marginTop: -SPACING.sm,
      marginBottom: SPACING.md,
    },
    errorText: {
      ...TYPOGRAPHY.footnote,
      color: theme.errorColor,
      marginTop: SPACING.sm,
    },
    textArea: {
      minHeight: 110,
      paddingTop: SPACING.sm,
    },
  });

export default AttendanceFormFields;
