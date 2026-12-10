import Button from "./Button";
import {useResponsive} from "../../theme/responsive";
import {shouldStackFields, FIELD_LAYOUT} from "../../theme/fieldStyles";
import React, {useEffect, useState} from "react";
import {View, StyleSheet} from "react-native";
import BottomSheet from "./BottomSheet";
import DatePickerColumn from "./DatePickerColumn";
import {SPACING} from "../../theme/spacing";

const MONTH_NAMES = [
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
];

// Tanggal yang sama tapi jamnya 00:00.
function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

// Jumlah hari dalam satu bulan.
function daysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

// Tambah nol di depan angka satu digit, contoh 7 jadi "07".
function twoDigits(number) {
  return number.toString().padStart(2, "0");
}

// Pemilih tanggal atau jam.
function CustomDatePicker(props) {
  const {visible, date, mode, maximumDate, minimumDate, onConfirm, onCancel} =
    props;
  const stacked = shouldStackFields(useResponsive());
  const [selectedDate, setSelectedDate] = useState(date);

  // Mulai dari tanggal yang dikirim setiap dialog dibuka.
  useEffect(() => {
    if (visible) {
      setSelectedDate(date);
    }
  }, [visible, date]);

  // Bandingkan batas per hari.
  let minDay = null;
  if (minimumDate) {
    minDay = startOfDay(minimumDate);
  }
  let maxDay = null;
  if (maximumDate) {
    maxDay = startOfDay(maximumDate);
  }

  // Cek satu tanggal ada di luar batas.
  function isDateDisabled(year, month, day) {
    const checkDate = new Date(year, month, day);
    if (maxDay !== null && checkDate > maxDay) {
      return true;
    }
    if (minDay !== null && checkDate < minDay) {
      return true;
    }
    return false;
  }

  // Cek satu bulan tidak punya satu pun hari yang boleh dipilih.
  function isMonthDisabled(year, month) {
    if (maxDay !== null && new Date(year, month, 1) > maxDay) {
      return true;
    }
    if (minDay !== null && new Date(year, month + 1, 0) < minDay) {
      return true;
    }
    return false;
  }

  // Ganti jam atau menit. Diabaikan kalau hasilnya keluar batas.
  function changeTime(type, value) {
    const newDate = new Date(selectedDate);
    if (type === "hour") {
      newDate.setHours(value);
    } else {
      newDate.setMinutes(value);
    }
    if (maximumDate && newDate > maximumDate) {
      return;
    }
    if (minimumDate && newDate < minimumDate) {
      return;
    }
    setSelectedDate(newDate);
  }

  // Ganti hari, bulan, atau tahun.
  function changeDate(type, value) {
    const newDate = new Date(selectedDate);
    let year = newDate.getFullYear();
    let month = newDate.getMonth();
    let wantedDay = newDate.getDate();
    if (type === "year") {
      year = value;
    } else if (type === "month") {
      month = value;
    } else {
      wantedDay = value;
    }
    // Hari tidak boleh lewat panjang bulan.
    const day = Math.min(wantedDay, daysInMonth(year, month));
    newDate.setFullYear(year, month, day);

    let bound = null;
    if (minDay !== null && startOfDay(newDate) < minDay) {
      bound = minDay;
    } else if (maxDay !== null && startOfDay(newDate) > maxDay) {
      bound = maxDay;
    }
    if (bound) {
      newDate.setFullYear(
        bound.getFullYear(),
        bound.getMonth(),
        bound.getDate(),
      );
    }
    setSelectedDate(newDate);
  }

  // Kirim tanggal terpilih ke pemanggil.
  function handleConfirm() {
    onConfirm(selectedDate);
  }

  if (!visible) {
    return null;
  }

  const selectedYear = selectedDate.getFullYear();
  const selectedMonth = selectedDate.getMonth();

  // Isi kolom Day sesuai panjang bulan terpilih.
  const dayItems = [];
  const dayCount = daysInMonth(selectedYear, selectedMonth);
  for (let day = 1; day <= dayCount; day++) {
    dayItems.push({
      value: day,
      text: day,
      isSelected: selectedDate.getDate() === day,
      isDisabled: isDateDisabled(selectedYear, selectedMonth, day),
    });
  }

  // Isi kolom Month.
  const monthItems = [];
  for (let index = 0; index < MONTH_NAMES.length; index++) {
    monthItems.push({
      value: index,
      text: MONTH_NAMES[index],
      isSelected: selectedMonth === index,
      isDisabled: isMonthDisabled(selectedYear, index),
    });
  }

  // Isi kolom Year.
  const currentYear = new Date().getFullYear();
  let minYear = currentYear - 5;
  if (minimumDate) {
    minYear = minimumDate.getFullYear();
  }
  let maxYear = currentYear + 5;
  if (maximumDate) {
    maxYear = maximumDate.getFullYear();
  }
  const yearItems = [];
  for (let year = minYear; year <= maxYear; year++) {
    yearItems.push({
      value: year,
      text: year,
      isSelected: selectedYear === year,
      isDisabled: false,
    });
  }

  // Isi kolom Hour dan Minute.
  const hourItems = [];
  for (let hour = 0; hour < 24; hour++) {
    hourItems.push({
      value: hour,
      text: twoDigits(hour),
      isSelected: selectedDate.getHours() === hour,
      isDisabled: false,
    });
  }
  const minuteItems = [];
  for (let minute = 0; minute < 60; minute++) {
    minuteItems.push({
      value: minute,
      text: twoDigits(minute),
      isSelected: selectedDate.getMinutes() === minute,
      isDisabled: false,
    });
  }

  let title = "Pick a time";
  if (mode === "date") {
    title = "Pick a date";
  }

  return (
    <BottomSheet
      visible={visible}
      title={title}
      showClose={false}
      onClose={onCancel}>
      <View style={styles.body}>
        <View style={styles.pickerContainer}>
          {mode === "date" ? (
            <>
              <DatePickerColumn
                label="Day"
                items={dayItems}
                onSelect={value => changeDate("day", value)}
              />
              <DatePickerColumn
                label="Month"
                items={monthItems}
                onSelect={value => changeDate("month", value)}
              />
              <DatePickerColumn
                label="Year"
                items={yearItems}
                onSelect={value => changeDate("year", value)}
              />
            </>
          ) : (
            <>
              <DatePickerColumn
                label="Hour"
                items={hourItems}
                onSelect={value => changeTime("hour", value)}
              />
              <DatePickerColumn
                label="Minute"
                items={minuteItems}
                onSelect={value => changeTime("minute", value)}
              />
            </>
          )}
        </View>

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

const styles = StyleSheet.create({
  footerButton: {flex: 1},
  body: {
    paddingHorizontal: SPACING.md,
    flexShrink: 1,
  },
  pickerContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: SPACING.lg,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: SPACING.md,
  },
});

export default CustomDatePicker;
