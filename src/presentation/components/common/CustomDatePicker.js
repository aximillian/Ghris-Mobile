import React, {useCallback, useEffect, useMemo, useState} from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";
import AppModal from "./AppModal";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING, RADIUS} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";

const startOfDay = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());

export const CustomDatePicker = ({
  visible,
  date,
  mode,
  maximumDate,
  minimumDate,
  onConfirm,
  onCancel,
}) => {
  const theme = useAppTheme();
  const [selectedDate, setSelectedDate] = useState(date);

  // Sync selectedDate when date prop changes or picker becomes visible
  useEffect(() => {
    if (visible) {
      setSelectedDate(date);
    }
  }, [visible, date]);

  const years = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const minYear = minimumDate ? minimumDate.getFullYear() : currentYear - 5;
    const maxYear = maximumDate ? maximumDate.getFullYear() : currentYear + 5;

    return Array.from({length: maxYear - minYear + 1}, (_, i) => minYear + i);
  }, [maximumDate, minimumDate]);

  const months = useMemo(
    () => [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ],
    [],
  );

  const days = useMemo(() => {
    const daysInMonth = new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth() + 1,
      0,
    ).getDate();

    return Array.from({length: daysInMonth}, (_, i) => i + 1);
  }, [selectedDate]);

  const hours = useMemo(() => Array.from({length: 24}, (_, i) => i), []);
  const minutes = useMemo(() => Array.from({length: 60}, (_, i) => i), []);

  // Batas tanggal dibandingkan per HARI, bukan jam: minimumDate yang membawa jam
  // (mis. "3 hari lalu, jam sekarang") tidak boleh mematikan hari itu sendiri.
  const minDay = minimumDate ? startOfDay(minimumDate) : null;
  const maxDay = maximumDate ? startOfDay(maximumDate) : null;

  const isDateDisabled = useCallback(
    (year, month, day) => {
      const checkDate = new Date(year, month, day);
      return (
        (maxDay !== null && checkDate > maxDay) ||
        (minDay !== null && checkDate < minDay)
      );
    },
    [maxDay, minDay],
  );

  // Bulan tanpa satu pun hari yang boleh dipilih.
  const isMonthDisabled = useCallback(
    (year, month) =>
      (maxDay !== null && new Date(year, month, 1) > maxDay) ||
      (minDay !== null && new Date(year, month + 1, 0) < minDay),
    [maxDay, minDay],
  );

  const handleDateChange = useCallback(
    (type, value) => {
      const newDate = new Date(selectedDate);

      if (type === "hour" || type === "minute") {
        if (type === "hour") {
          newDate.setHours(value);
        } else {
          newDate.setMinutes(value);
        }
        if (
          (maximumDate && newDate > maximumDate) ||
          (minimumDate && newDate < minimumDate)
        ) {
          return;
        }
        setSelectedDate(newDate);
        return;
      }

      // Tanggal: hari dijepit ke panjang bulan (31 Okt → Sep = 30 Sep, bukan
      // 1 Okt), lalu ke rentang min–max. Pindah bulan/tahun tidak pernah
      // "terkunci" walau rentangnya hanya beberapa hari melintasi batas bulan.
      const year = type === "year" ? value : newDate.getFullYear();
      const month = type === "month" ? value : newDate.getMonth();
      const wantedDay = type === "day" ? value : newDate.getDate();
      const day = Math.min(wantedDay, new Date(year, month + 1, 0).getDate());
      newDate.setFullYear(year, month, day);

      const bound =
        minDay !== null && startOfDay(newDate) < minDay
          ? minDay
          : maxDay !== null && startOfDay(newDate) > maxDay
          ? maxDay
          : null;
      if (bound) {
        newDate.setFullYear(
          bound.getFullYear(),
          bound.getMonth(),
          bound.getDate(),
        );
      }
      setSelectedDate(newDate);
    },
    [maximumDate, minimumDate, maxDay, minDay, selectedDate],
  );

  const handleConfirm = useCallback(() => {
    onConfirm(selectedDate);
  }, [onConfirm, selectedDate]);

  if (!visible) {
    return null;
  }

  return (
    <AppModal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onCancel}>
      <View style={styles.overlay}>
        <View
          style={[styles.container, {backgroundColor: theme.backgroundCard}]}>
          <Text style={[styles.title, {color: theme.textMain}]}>
            {mode === "date" ? "Select Date" : "Select Time"}
          </Text>

          <View style={styles.pickerContainer}>
            {mode === "date" ? (
              <>
                <View style={styles.pickerColumn}>
                  <Text style={[styles.label, {color: theme.textSecondary}]}>
                    Day
                  </Text>
                  <ScrollView style={styles.scrollView}>
                    {days.map(day => {
                      const disabled = isDateDisabled(
                        selectedDate.getFullYear(),
                        selectedDate.getMonth(),
                        day,
                      );
                      return (
                        <TouchableOpacity
                          key={day}
                          style={[
                            styles.pickerItem,
                            selectedDate.getDate() === day && {
                              backgroundColor: theme.primaryBlueLight,
                            },
                            disabled && styles.disabledItem,
                          ]}
                          onPress={() =>
                            !disabled && handleDateChange("day", day)
                          }
                          disabled={disabled}>
                          <Text
                            style={[
                              styles.pickerText,
                              {color: theme.textMain},
                              selectedDate.getDate() === day && {
                                color: theme.primaryHover,
                                fontWeight: TYPOGRAPHY.fontWeight.bold,
                              },
                              disabled && {color: theme.textSecondary},
                            ]}>
                            {day}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                </View>

                <View style={styles.pickerColumn}>
                  <Text style={[styles.label, {color: theme.textSecondary}]}>
                    Month
                  </Text>
                  <ScrollView style={styles.scrollView}>
                    {months.map((month, index) => {
                      const disabled = isMonthDisabled(
                        selectedDate.getFullYear(),
                        index,
                      );
                      return (
                        <TouchableOpacity
                          key={index}
                          style={[
                            styles.pickerItem,
                            selectedDate.getMonth() === index && {
                              backgroundColor: theme.primaryBlueLight,
                            },
                            disabled && styles.disabledItem,
                          ]}
                          onPress={() => handleDateChange("month", index)}
                          disabled={disabled}>
                          <Text
                            style={[
                              styles.pickerText,
                              {color: theme.textMain},
                              selectedDate.getMonth() === index && {
                                color: theme.primaryHover,
                                fontWeight: TYPOGRAPHY.fontWeight.bold,
                              },
                              disabled && {color: theme.textSecondary},
                            ]}>
                            {month}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                </View>

                <View style={styles.pickerColumn}>
                  <Text style={[styles.label, {color: theme.textSecondary}]}>
                    Year
                  </Text>
                  <ScrollView style={styles.scrollView}>
                    {years.map(year => (
                      <TouchableOpacity
                        key={year}
                        style={[
                          styles.pickerItem,
                          selectedDate.getFullYear() === year && {
                            backgroundColor: theme.primaryBlueLight,
                          },
                        ]}
                        onPress={() => handleDateChange("year", year)}>
                        <Text
                          style={[
                            styles.pickerText,
                            {color: theme.textMain},
                            selectedDate.getFullYear() === year && {
                              color: theme.primaryHover,
                              fontWeight: TYPOGRAPHY.fontWeight.bold,
                            },
                          ]}>
                          {year}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              </>
            ) : (
              <>
                <View style={styles.pickerColumn}>
                  <Text style={[styles.label, {color: theme.textSecondary}]}>
                    Hour
                  </Text>
                  <ScrollView style={styles.scrollView}>
                    {hours.map(hour => (
                      <TouchableOpacity
                        key={hour}
                        style={[
                          styles.pickerItem,
                          selectedDate.getHours() === hour && {
                            backgroundColor: theme.primaryBlueLight,
                          },
                        ]}
                        onPress={() => handleDateChange("hour", hour)}>
                        <Text
                          style={[
                            styles.pickerText,
                            {color: theme.textMain},
                            selectedDate.getHours() === hour && {
                              color: theme.primaryHover,
                              fontWeight: TYPOGRAPHY.fontWeight.bold,
                            },
                          ]}>
                          {hour.toString().padStart(2, "0")}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>

                <View style={styles.pickerColumn}>
                  <Text style={[styles.label, {color: theme.textSecondary}]}>
                    Minute
                  </Text>
                  <ScrollView style={styles.scrollView}>
                    {minutes.map(minute => (
                      <TouchableOpacity
                        key={minute}
                        style={[
                          styles.pickerItem,
                          selectedDate.getMinutes() === minute && {
                            backgroundColor: theme.primaryBlueLight,
                          },
                        ]}
                        onPress={() => handleDateChange("minute", minute)}>
                        <Text
                          style={[
                            styles.pickerText,
                            {color: theme.textMain},
                            selectedDate.getMinutes() === minute && {
                              color: theme.primaryHover,
                              fontWeight: TYPOGRAPHY.fontWeight.bold,
                            },
                          ]}>
                          {minute.toString().padStart(2, "0")}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              </>
            )}
          </View>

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
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(6,6,6,0.40)",
    paddingHorizontal: SPACING.lg,
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    width: "100%",
    maxWidth: 420,
    maxHeight: "70%",
  },
  title: {
    ...TYPOGRAPHY.headline,
    textAlign: "center",
    marginBottom: SPACING.lg,
  },
  pickerContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: SPACING.lg,
  },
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
