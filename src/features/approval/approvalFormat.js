import {daysSince} from "../../shared/utils/approvalState";

// Ubah "2025-08-11" jadi "11 Aug".
function shortDay(key) {
  return new Date(`${key}T00:00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });
}

// Contoh: 1 jadi "1 day", 3 jadi "3 days".
function dayCount(count) {
  if (count === 1) {
    return "1 day";
  }
  return `${count} days`;
}

// Ringkasan satu baris untuk kartu.
export function summaryOf(type, item) {
  if (type === "attendance") {
    const day = new Date(`${item.workDate}T00:00:00`).toLocaleDateString(
      "en-GB",
      {weekday: "short", day: "numeric", month: "short"},
    );
    return `${day} · ${item.attendanceStartTime}–${item.attendanceEndTime}`;
  }
  if (type === "leave") {
    let range = shortDay(item.leaveRequestStart);
    if (item.leaveRequestEnd !== item.leaveRequestStart) {
      range = `${range} – ${shortDay(item.leaveRequestEnd)}`;
    }
    return `${item.leaveTypeName} · ${range} · ${dayCount(item.daysCount)}`;
  }
  let items = "1 item";
  if (item.details.length !== 1) {
    items = `${item.details.length} items`;
  }
  return `Rp ${Math.round(item.totalAmount).toLocaleString(
    "id-ID",
  )} · ${items}`;
}

// Lama menunggu, contoh "Waiting 4 days".
export function waitingText(createdAt) {
  const days = daysSince(createdAt);
  if (days < 1) {
    return "New today";
  }
  return `Waiting ${dayCount(days)}`;
}

// Mulai 3 hari, lama menunggu diberi warna peringatan.
export function isWaitingLong(createdAt) {
  return daysSince(createdAt) >= 3;
}
