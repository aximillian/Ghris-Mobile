import React, {useState, useEffect, useMemo} from "react";
import {View, Text, TouchableOpacity, StyleSheet} from "react-native";
import AppModal from "./AppModal";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING, RADIUS} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function toDateKey(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(
    2,
    "0",
  )}`;
}

function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

// Kalender bulan dengan toggle-select multi tanggal (non-contiguous), untuk
// backend yang menyimpan cuti per-hari (bukan single date range).
export const MultiDatePicker = ({
  visible,
  selectedDates = [], // array 'YYYY-MM-DD'
  minimumDate,
  onConfirm,
  onCancel,
}) => {
  const theme = useAppTheme();
  const s = useMemo(() => styles(theme), [theme]);

  const [viewDate, setViewDate] = useState(new Date());
  const [selected, setSelected] = useState(new Set(selectedDates));

  useEffect(() => {
    if (!visible) {
      return;
    }
    setSelected(new Set(selectedDates));
    if (selectedDates.length > 0) {
      const [y, m] = selectedDates[0].split("-").map(Number);
      setViewDate(new Date(y, m - 1, 1));
    } else {
      setViewDate(new Date());
    }
  }, [visible, selectedDates]);

  if (!visible) {
    return null;
  }

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const minDay = minimumDate ? startOfDay(minimumDate) : null;

  const cells = [];
  for (let i = 0; i < firstDayOfWeek; i++) {
    cells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(day);
  }

  const toggleDay = day => {
    const cellDate = new Date(year, month, day);
    if (minDay && cellDate < minDay) {
      return;
    }

    const key = toDateKey(year, month, day);
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const changeMonth = delta => setViewDate(new Date(year, month + delta, 1));

  const handleConfirm = () => onConfirm(Array.from(selected).sort());

  return (
    <AppModal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onCancel}>
      <View style={s.overlay}>
        <View style={s.container}>
          <Text style={s.title}>Pick your leave days</Text>

          <View style={s.monthHeader}>
            <TouchableOpacity
              onPress={() => changeMonth(-1)}
              style={s.navButton}>
              <Icon name="chevron-left" size={24} color={theme.primaryBlue} />
            </TouchableOpacity>
            <Text style={s.monthText}>
              {MONTH_NAMES[month]} {year}
            </Text>
            <TouchableOpacity
              onPress={() => changeMonth(1)}
              style={s.navButton}>
              <Icon name="chevron-right" size={24} color={theme.primaryBlue} />
            </TouchableOpacity>
          </View>

          <View style={s.weekdayRow}>
            {WEEKDAYS.map(w => (
              <Text key={w} style={s.weekdayText}>
                {w}
              </Text>
            ))}
          </View>

          <View style={s.grid}>
            {cells.map((day, index) => {
              if (day === null) {
                return <View key={`empty-${index}`} style={s.cell} />;
              }
              const key = toDateKey(year, month, day);
              const cellDate = new Date(year, month, day);
              const disabled = !!(minDay && cellDate < minDay);
              const isSelected = selected.has(key);

              return (
                <TouchableOpacity
                  key={key}
                  style={[
                    s.cell,
                    isSelected && s.cellSelected,
                    disabled && s.cellDisabled,
                  ]}
                  disabled={disabled}
                  onPress={() => toggleDay(day)}>
                  <Text
                    style={[
                      s.cellText,
                      isSelected && s.cellTextSelected,
                      disabled && s.cellTextDisabled,
                    ]}>
                    {day}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={s.summaryText}>{selected.size} day(s) selected</Text>

          <View style={s.buttonContainer}>
            <TouchableOpacity
              style={[
                s.cancelButton,
                {backgroundColor: theme.backgroundSecondary},
              ]}
              onPress={onCancel}>
              <Text style={[s.cancelButtonText, {color: theme.primaryBlue}]}>
                Cancel
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[s.confirmButton, {backgroundColor: theme.primaryBlue}]}
              onPress={handleConfirm}>
              <Text style={[s.confirmButtonText, {color: theme.iconOnPrimary}]}>
                Confirm
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </AppModal>
  );
};

const styles = theme =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: theme.overlay,
      paddingHorizontal: SPACING.lg,
      justifyContent: "center",
      alignItems: "center",
    },
    container: {
      width: "100%",
      maxWidth: 420,
      borderRadius: RADIUS.xl,
      padding: SPACING.lg,
      backgroundColor: theme.backgroundCard,
    },
    title: {
      ...TYPOGRAPHY.headline,
      textAlign: "center",
      color: theme.textMain,
      marginBottom: SPACING.md,
    },
    monthHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: SPACING.sm,
    },
    navButton: {
      padding: SPACING.xs,
    },
    monthText: {
      fontSize: TYPOGRAPHY.fontSize.lg,
      fontWeight: TYPOGRAPHY.fontWeight.semibold,
      color: theme.textMain,
    },
    weekdayRow: {
      flexDirection: "row",
      marginBottom: SPACING.xs,
    },
    weekdayText: {
      flex: 1,
      textAlign: "center",
      fontSize: TYPOGRAPHY.fontSize.sm,
      fontWeight: TYPOGRAPHY.fontWeight.semibold,
      color: theme.textSecondary,
    },
    grid: {
      flexDirection: "row",
      flexWrap: "wrap",
    },
    cell: {
      width: `${100 / 7}%`,
      aspectRatio: 1,
      justifyContent: "center",
      alignItems: "center",
      marginVertical: 2,
    },
    cellSelected: {
      backgroundColor: theme.primaryBlue,
      borderRadius: RADIUS.full,
    },
    cellDisabled: {
      opacity: 0.3,
    },
    cellText: {
      fontSize: TYPOGRAPHY.fontSize.md,
      color: theme.textMain,
    },
    cellTextSelected: {
      color: theme.iconOnPrimary,
      fontWeight: TYPOGRAPHY.fontWeight.bold,
    },
    cellTextDisabled: {
      color: theme.textSecondary,
    },
    summaryText: {
      textAlign: "center",
      marginTop: SPACING.sm,
      marginBottom: SPACING.md,
      fontSize: TYPOGRAPHY.fontSize.md,
      color: theme.textSecondary,
    },
    buttonContainer: {
      flexDirection: "row",
      justifyContent: "space-between",
      gap: SPACING.md,
    },
    cancelButton: {
      flex: 1,
      minHeight: 48,
      justifyContent: "center",
      borderRadius: RADIUS.md,
      alignItems: "center",
    },
    cancelButtonText: {
      fontSize: TYPOGRAPHY.fontSize.md,
      fontWeight: TYPOGRAPHY.fontWeight.semibold,
    },
    confirmButton: {
      flex: 1,
      minHeight: 48,
      justifyContent: "center",
      borderRadius: RADIUS.md,
      alignItems: "center",
    },
    confirmButtonText: {
      fontSize: TYPOGRAPHY.fontSize.md,
      fontWeight: TYPOGRAPHY.fontWeight.semibold,
    },
  });

export default MultiDatePicker;
