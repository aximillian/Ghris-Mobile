import React, {useState, useMemo} from "react";
import {View, Text, StyleSheet, TouchableOpacity} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import MultiDatePicker from "../../presentation/components/common/MultiDatePicker";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {formatDayChip, formatDayCount} from "./leaveFormat";

// Pilih tanggal cuti.
function LeaveDatesField(props) {
  const days = props.days;
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [showPicker, setShowPicker] = useState(false);

  // Simpan tanggal yang dipilih lalu tutup pemilih.
  function handleConfirm(picked) {
    props.onChange(picked);
    setShowPicker(false);
  }

  let valueStyle = styles.placeholder;
  let valueText = "Pick your days";
  if (days.length > 0) {
    valueStyle = styles.selectorText;
    valueText = `${formatDayCount(days.length)} selected`;
  }

  return (
    <View style={styles.field}>
      <Text style={styles.label}>Dates</Text>
      <TouchableOpacity
        style={[styles.selector, props.error && styles.selectorError]}
        onPress={() => setShowPicker(true)}
        disabled={props.isSending}>
        <Text style={valueStyle}>{valueText}</Text>
        <Icon name="calendar" size={20} color={theme.primaryBlue} />
      </TouchableOpacity>
      {props.error ? (
        <Text style={styles.errorText}>{props.error}</Text>
      ) : (
        <Text style={styles.hint}>Up to 7 days back</Text>
      )}
      {days.length > 0 && (
        <View style={styles.chipRow}>
          {days.map(day => (
            <View key={day} style={styles.chip}>
              <Text style={styles.chipText}>{formatDayChip(day)}</Text>
            </View>
          ))}
        </View>
      )}

      <MultiDatePicker
        visible={showPicker}
        selectedDates={days}
        minimumDate={props.minDate}
        onConfirm={handleConfirm}
        onCancel={() => setShowPicker(false)}
      />
    </View>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    field: {
      marginBottom: SPACING.md,
    },
    label: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textBody,
      marginBottom: SPACING.xs,
    },
    selector: {
      minHeight: 48,
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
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
    placeholder: {
      ...TYPOGRAPHY.body,
      color: theme.textMuted,
    },
    hint: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
      marginTop: SPACING.xs,
    },
    errorText: {
      ...TYPOGRAPHY.footnote,
      color: theme.errorColor,
      marginTop: SPACING.xs,
    },
    chipRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: SPACING.xs,
      marginTop: SPACING.sm,
    },
    chip: {
      backgroundColor: theme.primaryBlueLight,
      borderRadius: RADIUS.full,
      paddingHorizontal: SPACING.sm,
      paddingVertical: 2,
    },
    chipText: {
      ...TYPOGRAPHY.footnote,
      color: theme.primaryBlue,
    },
  });

export default LeaveDatesField;
