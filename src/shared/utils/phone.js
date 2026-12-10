// Batas angka nomor HP, sama dengan aturan Service (10–15 angka).
export const PHONE_MAX_DIGITS = 15;

// Sisakan angka dan satu + di depan, maksimal 15 angka.
export function cleanPhone(text) {
  let prefix = "";
  if (text.startsWith("+")) {
    prefix = "+";
  }
  const digits = text.replace(/[^0-9]/g, "").slice(0, PHONE_MAX_DIGITS);
  return prefix + digits;
}

// Panjang ketikan maksimal, + di depan tidak dihitung sebagai angka.
export function phoneMaxLength(phone) {
  if (phone.startsWith("+")) {
    return PHONE_MAX_DIGITS + 1;
  }
  return PHONE_MAX_DIGITS;
}
