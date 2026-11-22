// Batas mundur 3 hari.
export const DAYS_BACK = 3;

// Tambah nol di depan angka satu digit, contoh 8 jadi "08".
function pad(number) {
  return String(number).padStart(2, "0");
}

// Ubah Date jadi "YYYY-MM-DD" menurut tanggal di HP.
export function toDateKey(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )}`;
}

// Ubah "YYYY-MM-DD" jadi Date jam 00:00.
export function fromDateKey(key) {
  return new Date(`${key}T00:00:00`);
}

// Ubah Date jadi "HH:MM".
export function toTimeKey(date) {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

// Ubah "HH:MM" jadi Date.
export function fromTimeKey(key) {
  const parts = String(key).split(":");
  const date = new Date();
  date.setHours(Number(parts[0]), Number(parts[1]), 0, 0);
  return date;
}

// Tanggal paling awal yang boleh dipilih.
export function earliestWorkDay(today) {
  const day = new Date(today);
  day.setHours(0, 0, 0, 0);
  day.setDate(day.getDate() - DAYS_BACK);
  return day;
}

// Cek tanggal masih dalam batas.
export function isWithinWindow(workDateKey, today) {
  return workDateKey >= toDateKey(earliestWorkDay(today));
}

// Ubah "2025-08-11" jadi "Mon, 11 Aug 2025".
export function formatWorkDate(key) {
  if (!key) {
    return "-";
  }
  return fromDateKey(key).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// Ubah waktu ISO jadi tanggal singkat, contoh "11 Aug 2025".
export function formatSentDate(value) {
  if (!value) {
    return "-";
  }
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// Lama kerja dalam menit.
export function minutesBetween(start, end) {
  const startParts = String(start).split(":");
  const endParts = String(end).split(":");
  const startMinutes = Number(startParts[0]) * 60 + Number(startParts[1]);
  const endMinutes = Number(endParts[0]) * 60 + Number(endParts[1]);
  if (endMinutes <= startMinutes) {
    return 0;
  }
  return endMinutes - startMinutes;
}

// Ubah menit jadi "8h 30m".
export function formatDuration(minutes) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (rest === 0) {
    return `${hours}h`;
  }
  return `${hours}h ${rest}m`;
}

// Isian awal form.
export function buildStartForm(source, missedDay) {
  const todayKey = toDateKey(new Date());
  const startForm = {
    workDate: todayKey,
    taskReceived: todayKey,
    taskDue: todayKey,
    startTime: "08:00",
    endTime: "17:00",
    activity: "",
  };
  if (source) {
    startForm.workDate = source.workDate;
    startForm.taskReceived = source.attendanceDateTaskReceived;
    startForm.taskDue = source.attendanceTaskDueDate;
    startForm.startTime = source.attendanceStartTime;
    startForm.endTime = source.attendanceEndTime;
    startForm.activity = source.attendanceActivity;
  } else if (missedDay) {
    startForm.workDate = missedDay;
    startForm.taskReceived = missedDay;
    startForm.taskDue = missedDay;
  }
  return startForm;
}

// Teks jam kerja satu laporan, contoh "08:00–17:30 · 9h 30m".
export function formatWorkHours(start, end) {
  return `${start}–${end} · ${formatDuration(minutesBetween(start, end))}`;
}
