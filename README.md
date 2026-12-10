# Ghris-Mobile

Aplikasi mobile GHRIS untuk Lead dan Tenaga Kerja: presensi, cuti, reimbursement, dokumen pribadi,
persetujuan pengajuan, dan penilaian Tenaga Kerja.

**Stack:** React Native 0.73, React Navigation, Firebase Cloud Messaging, react-native-config.

## Prasyarat

Node 18 ke atas, JDK 17, Android SDK, dan backend GHRIS yang bisa dijangkau dari HP atau emulator.

## Variabel lingkungan

Buat berkas `.env` di folder ini:

- `SERVER_URL_API_DEV`: alamat backend untuk build debug. Emulator Android: `http://10.0.2.2:3000`.
- `SERVER_URL_API_PROD`: alamat backend untuk build release.

Setelah `.env` diubah, build ulang aplikasi.

## Menjalankan (Android)

```bash
npm install
npm start            # Metro, biarkan berjalan
npm run android      # build debug ke emulator atau HP
```

APK release: `cd android && ./gradlew assembleRelease`.

## Push notification

Letakkan `google-services.json` dari Firebase Console di `android/app/`. Project Firebase-nya harus sama
dengan yang dipakai backend.

Dokumentasi rancangan lengkap ada di folder `Doc/` proyek GHRIS.
