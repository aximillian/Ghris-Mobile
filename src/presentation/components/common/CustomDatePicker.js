import React, {useState, useEffect} from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import {useAppTheme} from '../../theme/useAppTheme';
import {SPACING} from '../../theme/spacing';
import {TYPOGRAPHY} from '../../theme/typography';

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

  const currentYear = new Date().getFullYear();
  const minYear = minimumDate ? minimumDate.getFullYear() : currentYear - 5;
  const maxYear = maximumDate ? maximumDate.getFullYear() : currentYear + 5;
  const years = Array.from(
    {length: maxYear - minYear + 1},
    (_, i) => minYear + i,
  );
  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  // Calculate days in selected month
  const daysInMonth = new Date(
    selectedDate.getFullYear(),
    selectedDate.getMonth() + 1,
    0,
  ).getDate();
  const days = Array.from({length: daysInMonth}, (_, i) => i + 1);
  const hours = Array.from({length: 24}, (_, i) => i);
  const minutes = Array.from({length: 60}, (_, i) => i);

  const isDateDisabled = (year, month, day) => {
    const checkDate = new Date(year, month, day);
    if (maximumDate && checkDate > maximumDate) return true;
    if (minimumDate && checkDate < minimumDate) return true;
    return false;
  };

  const handleDateChange = (type, value) => {
    const newDate = new Date(selectedDate);
    switch (type) {
      case 'year':
        newDate.setFullYear(value);
        break;
      case 'month':
        newDate.setMonth(value);
        break;
      case 'day':
        newDate.setDate(value);
        break;
      case 'hour':
        newDate.setHours(value);
        break;
      case 'minute':
        newDate.setMinutes(value);
        break;
    }
    // Validate against min/max dates
    if (maximumDate && newDate > maximumDate) {
      return; // Don't update if exceeds maximum
    }
    if (minimumDate && newDate < minimumDate) {
      return; // Don't update if below minimum
    }
    setSelectedDate(newDate);
  };

  const handleConfirm = () => {
    onConfirm(selectedDate);
  };

  if (!visible) return null;

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onCancel}>
      <View style={styles.overlay}>
        <View
          style={[styles.container, {backgroundColor: theme.backgroundCard}]}>
          <Text style={[styles.title, {color: theme.textMain}]}>
            {mode === 'date' ? 'Select Date' : 'Select Time'}
          </Text>

          <View style={styles.pickerContainer}>
            {mode === 'date' ? (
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
                              backgroundColor: theme.primaryBlue,
                            },
                            disabled && styles.disabledItem,
                          ]}
                          onPress={() =>
                            !disabled && handleDateChange('day', day)
                          }
                          disabled={disabled}>
                          <Text
                            style={[
                              styles.pickerText,
                              {color: theme.textMain},
                              selectedDate.getDate() === day && {
                                color: theme.white,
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
                    {months.map((month, index) => (
                      <TouchableOpacity
                        key={index}
                        style={[
                          styles.pickerItem,
                          selectedDate.getMonth() === index && {
                            backgroundColor: theme.primaryBlue,
                          },
                        ]}
                        onPress={() => handleDateChange('month', index)}>
                        <Text
                          style={[
                            styles.pickerText,
                            {color: theme.textMain},
                            selectedDate.getMonth() === index && {
                              color: theme.white,
                              fontWeight: TYPOGRAPHY.fontWeight.bold,
                            },
                          ]}>
                          {month}
                        </Text>
                      </TouchableOpacity>
                    ))}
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
                            backgroundColor: theme.primaryBlue,
                          },
                        ]}
                        onPress={() => handleDateChange('year', year)}>
                        <Text
                          style={[
                            styles.pickerText,
                            {color: theme.textMain},
                            selectedDate.getFullYear() === year && {
                              color: theme.white,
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
                            backgroundColor: theme.primaryBlue,
                          },
                        ]}
                        onPress={() => handleDateChange('hour', hour)}>
                        <Text
                          style={[
                            styles.pickerText,
                            {color: theme.textMain},
                            selectedDate.getHours() === hour && {
                              color: theme.white,
                              fontWeight: TYPOGRAPHY.fontWeight.bold,
                            },
                          ]}>
                          {hour.toString().padStart(2, '0')}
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
                            backgroundColor: theme.primaryBlue,
                          },
                        ]}
                        onPress={() => handleDateChange('minute', minute)}>
                        <Text
                          style={[
                            styles.pickerText,
                            {color: theme.textMain},
                            selectedDate.getMinutes() === minute && {
                              color: theme.white,
                              fontWeight: TYPOGRAPHY.fontWeight.bold,
                            },
                          ]}>
                          {minute.toString().padStart(2, '0')}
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
              style={[styles.cancelButton, {backgroundColor: theme.lightBlue}]}
              onPress={onCancel}>
              <Text style={[styles.cancelButtonText, {color: theme.textMain}]}>
                Cancel
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.confirmButton,
                {backgroundColor: theme.primaryBlue},
              ]}
              onPress={handleConfirm}>
              <Text style={[styles.confirmButtonText, {color: theme.white}]}>
                Confirm
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    borderRadius: 16,
    padding: SPACING.lg,
    width: '85%',
    maxHeight: '70%',
  },
  title: {
    fontSize: TYPOGRAPHY.fontSize.xl,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  pickerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: SPACING.lg,
  },
  pickerColumn: {
    flex: 1,
    marginHorizontal: SPACING.xs,
  },
  label: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  scrollView: {
    maxHeight: 200,
  },
  pickerItem: {
    padding: SPACING.sm,
    alignItems: 'center',
    borderRadius: 8,
    marginVertical: 2,
  },
  disabledItem: {
    opacity: 0.3,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  cancelButton: {
    flex: 1,
    padding: SPACING.md,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: TYPOGRAPHY.fontSize.md,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
  },
  confirmButton: {
    flex: 1,
    padding: SPACING.md,
    borderRadius: 8,
    alignItems: 'center',
  },
  confirmButtonText: {
    fontSize: TYPOGRAPHY.fontSize.md,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
  },
});
