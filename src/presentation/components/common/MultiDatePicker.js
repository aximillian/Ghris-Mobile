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

// Kunci tanggal "2025-08-06".
function toDateKey(year, month, day) {
  const monthText = String(month + 1).padStart(2, "0");
  const dayText = String(day).padStart(2, "0");
  return `${year}-${monthText}-${dayText}`;
}

// Tanggal yang sama tapi jamnya 00:00.
function startOfDay(date) {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
}

// Pemilih beberapa tanggal.
function MultiDatePicker(props) {
  const {visible, minimumDate, onConfirm, onCancel} = props;
  let selectedDates = props.selectedDates;
  if (!selectedDates) {
    selectedDates = [];
  }
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [viewDate, setViewDate] = useState(new Date());
  const [selected, setSelected] = useState(new Set(selectedDates));

  // Isi pilihan awal saat dibuka.
  useEffect(() => {
    if (!visible) {
      return;
    }
    setSelected(new Set(selectedDates));
    if (selectedDates.length > 0) {
      const parts = selectedDates[0].split("-");
      const firstYear = Number(parts[0]);
      const firstMonth = Number(parts[1]);
      setViewDate(new Date(firstYear, firstMonth - 1, 1));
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
  let minDay = null;
  if (minimumDate) {
    minDay = startOfDay(minimumDate);
  }

  // Kotak kalender satu bulan.
  const cells = [];
  for (let i = 0; i < firstDayOfWeek; i++) {
    cells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(day);
  }

  // Cek tanggal ini sebelum batas awal.
  function isBeforeMinimum(day) {
    if (!minDay) {
      return false;
    }
    return new Date(year, month, day) < minDay;
  }

  // Pilih atau batalkan pilihan satu tanggal.
  function toggleDay(day) {
    if (isBeforeMinimum(day)) {
      return;
    }
    const key = toDateKey(year, month, day);
    setSelected(previous => {
      const next = new Set(previous);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  }

  // Pindah bulan.
  function changeMonth(delta) {
    setViewDate(new Date(year, month + delta, 1));
  }

  // Kirim tanggal terpilih yang sudah urut.
  function handleConfirm() {
    onConfirm(Array.from(selected).sort());
  }

  return (
    <AppModal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onCancel}>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <Text style={styles.title}>Pick your leave days</Text>

          <View style={styles.monthHeader}>
            <TouchableOpacity
              onPress={() => changeMonth(-1)}
              style={styles.navButton}>
              <Icon name="chevron-left" size={24} color={theme.primaryBlue} />
            </TouchableOpacity>
            <Text style={styles.monthText}>
              {MONTH_NAMES[month]} {year}
            </Text>
            <TouchableOpacity
              onPress={() => changeMonth(1)}
              style={styles.navButton}>
              <Icon name="chevron-right" size={24} color={theme.primaryBlue} />
            </TouchableOpacity>
          </View>

          <View style={styles.weekdayRow}>
            {WEEKDAYS.map(weekday => (
              <Text key={weekday} style={styles.weekdayText}>
                {weekday}
              </Text>
            ))}
          </View>

          <View style={styles.grid}>
            {cells.map((day, index) => {
              if (day === null) {
                return <View key={`empty-${index}`} style={styles.cell} />;
              }
              const key = toDateKey(year, month, day);
              const isDisabled = isBeforeMinimum(day);
              const isSelected = selected.has(key);

              return (
                <TouchableOpacity
                  key={key}
                  style={[
                    styles.cell,
                    isSelected && styles.cellSelected,
                    isDisabled && styles.cellDisabled,
                  ]}
                  disabled={isDisabled}
                  onPress={() => toggleDay(day)}>
                  <Text
                    style={[
                      styles.cellText,
                      isSelected && styles.cellTextSelected,
                      isDisabled && styles.cellTextDisabled,
                    ]}>
                    {day}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.summaryText}>
            {selected.size} day(s) selected
          </Text>

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[
                styles.cancelButton,
                {backgroundColor: theme.backgroundSecondary},
              ]}
              onPress={onCancel}>
              <Text
                style={[styles.cancelButtonText, {color: theme.primaryBlue}]}>
                Cancel
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.confirmButton,
                {backgroundColor: theme.primaryBlue},
              ]}
              onPress={handleConfirm}>
              <Text
                style={[
                  styles.confirmButtonText,
                  {color: theme.iconOnPrimary},
                ]}>
                Confirm
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </AppModal>
  );
}

const createStyles = theme =>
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
