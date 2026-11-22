import React, {useState, useMemo} from "react";
import {View, Text, StyleSheet, TouchableOpacity} from "react-native";
import Input from "../../presentation/components/common/Input";
import CustomDatePicker from "../../presentation/components/common/CustomDatePicker";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS} from "../../presentation/theme/spacing";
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
    const field = pickerField;
    setPickerField(null);
    if (field === "startTime" || field === "endTime") {
      props.onChangeField(field, toTimeKey(value));
    } else {
      props.onChangeField(field, toDateKey(value));
    }
  }

  // Satu kolom tanggal atau jam.
  function renderSelector(label, field, text, errorKey) {
    let error = null;
    if (fieldErrors[errorKey]) {
      error = fieldErrors[errorKey];
    }
    return (
      <View style={styles.field}>
        <Text style={styles.label}>{label}</Text>
        <TouchableOpacity
          style={[styles.selector, error && styles.selectorError]}
          onPress={() => setPickerField(field)}
          disabled={props.isSending}>
          <Text style={styles.selectorText}>{text}</Text>
        </TouchableOpacity>
        {error && <Text style={styles.errorText}>{error}</Text>}
      </View>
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
      {!fieldErrors.AttendanceWorkDate && (
        <Text style={styles.hintAbove}>Up to 3 days back</Text>
      )}

      <View style={styles.pair}>
        <View style={styles.flex}>
          {renderSelector(
            "Start time",
            "startTime",
            form.startTime,
            "AttendanceStartTime",
          )}
        </View>
        <View style={styles.flex}>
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

      <View style={styles.pair}>
        <View style={styles.flex}>
          {renderSelector(
            "Task received",
            "taskReceived",
            formatWorkDate(form.taskReceived),
            "AttendanceDateTaskReceived",
          )}
        </View>
        <View style={styles.flex}>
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
          visible={pickerField !== null}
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
      flex: 1,
    },
    field: {
      marginBottom: SPACING.md,
    },
    pair: {
      flexDirection: "row",
      gap: SPACING.sm,
    },
    label: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textBody,
      marginBottom: SPACING.xs,
    },
    selector: {
      minHeight: 48,
      justifyContent: "center",
      backgroundColor: theme.white,
      borderRadius: RADIUS.md,
      borderWidth: 1,
      borderColor: theme.border,
      paddingHorizontal: SPACING.md,
    },
    selectorError: {
      borderColor: theme.errorColor,
    },
    selectorText: {
      ...TYPOGRAPHY.body,
      color: theme.text,
    },
    hintAbove: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
      marginTop: -SPACING.sm,
      marginBottom: SPACING.md,
    },
    errorText: {
      ...TYPOGRAPHY.footnote,
      color: theme.errorColor,
      marginTop: SPACING.xs,
    },
    textArea: {
      minHeight: 110,
      paddingTop: SPACING.sm,
    },
  });

export default AttendanceFormFields;
