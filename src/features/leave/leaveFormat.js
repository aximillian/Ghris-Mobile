// Batas mundur 7 hari.
const DAYS_BACK = 7;

// Tanggal paling awal yang boleh dipilih.
export function earliestDay(today) {
  const day = new Date(today);
  day.setDate(day.getDate() - DAYS_BACK);
  return day;
}

// Ubah tanggal "2025-08-11" jadi "11 Aug 2025".
export function formatDay(value) {
  if (!value) {
    return "-";
  }
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// Ubah tanggal jadi "Mon, 11 Aug".
export function formatDayChip(value) {
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

// Contoh: 1 jadi "1 day", 3 jadi "3 days".
export function formatDayCount(count) {
  if (count === 1) {
    return "1 day";
  }
  return `${count} days`;
}

// Ringkasan tanggal cuti untuk kartu.
export function formatLeaveDays(days) {
  if (days.length === 0) {
    return "-";
  }
  const first = days[0];
  const last = days[days.length - 1];
  let range = formatDay(first);
  if (first !== last) {
    let firstText = formatDay(first);
    // Tahun cukup ditulis sekali kalau sama.
    if (first.slice(0, 4) === last.slice(0, 4)) {
      firstText = new Date(`${first}T00:00:00`).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
      });
    }
    range = `${firstText} – ${formatDay(last)}`;
  }
  return `${range} · ${formatDayCount(days.length)}`;
}
