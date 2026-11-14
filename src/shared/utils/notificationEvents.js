// Kabar kecil "isi kotak notifikasi mungkin berubah", supaya lonceng di Home memuat ulang jumlah belum dibaca.
const listeners = [];

// Daftarkan fungsi yang dipanggil saat ada kabar. Hasilnya fungsi untuk berhenti mendengar.
export function onNotificationsChanged(listener) {
  listeners.push(listener);
  return () => {
    const index = listeners.indexOf(listener);
    if (index >= 0) {
      listeners.splice(index, 1);
    }
  };
}

// Kirim kabar ke semua yang mendengar. Dipanggil saat push masuk dan saat app kembali aktif.
export function emitNotificationsChanged() {
  for (const listener of listeners.slice()) {
    listener();
  }
}
