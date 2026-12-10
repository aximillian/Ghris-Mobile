import Button from "./Button";
import {useResponsive} from "../../theme/responsive";
import {shouldStackFields, FIELD_LAYOUT} from "../../theme/fieldStyles";
import React, {useState, useEffect, useMemo} from "react";
import {View, Text, TouchableOpacity, StyleSheet} from "react-native";
import BottomSheet from "./BottomSheet";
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
  const stacked = shouldStackFields(useResponsive());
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
    <BottomSheet
      visible={visible}
      title="Pick your leave days"
      showClose={false}
      onClose={onCancel}>
      <View style={styles.body}>
        <View style={styles.monthHeader}>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Previous month"
            onPress={() => changeMonth(-1)}
            style={styles.navButton}>
            <Icon name="chevron-left" size={24} color={theme.primaryBlue} />
          </TouchableOpacity>
          <Text style={styles.monthText}>
            {MONTH_NAMES[month]} {year}
          </Text>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Next month"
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
                accessibilityRole="checkbox"
                accessibilityLabel={key}
                accessibilityState={{
                  checked: isSelected,
                  disabled: isDisabled,
                }}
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

        <Text style={styles.summaryText}>{selected.size} day(s) selected</Text>

        <View
          style={[
            styles.buttonContainer,
            stacked && FIELD_LAYOUT.stackReverse,
          ]}>
          <Button
            title="Cancel"
            variant="tertiary"
            onPress={onCancel}
            style={!stacked && styles.footerButton}
          />
          <Button
            title="Confirm"
            onPress={handleConfirm}
            style={!stacked && styles.footerButton}
          />
        </View>
      </View>
    </BottomSheet>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    footerButton: {flex: 1},
    body: {
      paddingHorizontal: SPACING.md,
    },
    monthHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: SPACING.sm,
    },
    navButton: {
      padding: SPACING.sm,
    },
    monthText: {
      ...TYPOGRAPHY.headline,
      fontWeight: "600",
      color: theme.textMain,
    },
    weekdayRow: {
      flexDirection: "row",
      marginBottom: SPACING.sm,
    },
    weekdayText: {
      flex: 1,
      textAlign: "center",
      ...TYPOGRAPHY.footnote,
      fontWeight: "600",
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
      marginVertical: 0,
    },
    cellSelected: {
      backgroundColor: theme.primaryBlue,
      borderRadius: RADIUS.full,
    },
    cellDisabled: {
      opacity: 0.3,
    },
    cellText: {
      ...TYPOGRAPHY.callout,
      color: theme.textMain,
    },
    cellTextSelected: {
      color: theme.iconOnPrimary,
      fontWeight: "700",
    },
    cellTextDisabled: {
      color: theme.textSecondary,
    },
    summaryText: {
      textAlign: "center",
      marginTop: SPACING.sm,
      marginBottom: SPACING.md,
      ...TYPOGRAPHY.callout,
      color: theme.textSecondary,
    },
    buttonContainer: {
      flexDirection: "row",
      justifyContent: "space-between",
      gap: SPACING.md,
    },
  });

export default MultiDatePicker;
