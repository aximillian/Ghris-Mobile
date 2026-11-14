// Teks tanggal, jam, dan durasi untuk layar Attendance, serta batas 3 hari ke belakang.

// Laporan kerja boleh dikirim sampai 3 hari ke belakang. Service tetap mengecek ulang.
export const DAYS_BACK = 3;

const pad = n => String(n).padStart(2, "0");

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

// Ubah "HH:MM" jadi Date hari ini di jam itu, untuk pemilih jam.
export function fromTimeKey(key) {
  const parts = String(key).split(":");
  const date = new Date();
  date.setHours(Number(parts[0]), Number(parts[1]), 0, 0);
  return date;
}

// Tanggal paling awal yang boleh dipilih, dihitung dari hari ini.
export function earliestWorkDay(today) {
  const day = new Date(today);
  day.setHours(0, 0, 0, 0);
  day.setDate(day.getDate() - DAYS_BACK);
  return day;
}

// Cek tanggal kerja "YYYY-MM-DD" masih dalam batas 3 hari dari hari ini.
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

// Lama kerja dalam menit dari "HH:MM" ke "HH:MM". Hasilnya 0 kalau jam selesai tidak setelah jam mulai.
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

// Ubah menit jadi teks durasi, contoh 510 jadi "8h 30m" dan 480 jadi "8h".
export function formatDuration(minutes) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (rest === 0) {
    return `${hours}h`;
  }
  return `${hours}h ${rest}m`;
}

// Teks jam kerja satu laporan, contoh "08:00–17:30 · 9h 30m".
export function formatWorkHours(start, end) {
  return `${start}–${end} · ${formatDuration(minutesBetween(start, end))}`;
}
