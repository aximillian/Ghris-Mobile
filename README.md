# GhrisMob

Aplikasi mobile GHRIS untuk **Lead** dan **Tenaga Kerja (TK)**: TK mengisi presensi (timesheet), cuti,
reimbursement, melihat kontrak & berkas pribadinya; Lead menyetujui pengajuan dan menilai TK di Team-nya.

**Stack:** React Native 0.73 · React Navigation · Firebase Cloud Messaging · react-native-config ·
Keychain/Keystore untuk token. Struktur `src/`: presentation → use case → repository → data source.

> Dokumentasi sistem ada di [`../Doc/`](../Doc/README.md): alur per modul di `RANCANGAN-SISTEM.md` §3, pedoman
> UI di `UI-GUIDELINES.md`. Berkas ini hanya petunjuk menjalankan.

## Prasyarat

Node ≥ 18, JDK 17 & Android SDK (lihat [setup React Native](https://reactnative.dev/docs/environment-setup)),
`GhrisService` yang bisa dijangkau dari HP/emulator.

## Variabel lingkungan (`.env`, dibaca `react-native-config`)

| Variabel | Dipakai saat | Catatan |
|---|---|---|
| `SERVER_URL_API_DEV` | build debug (`__DEV__`) | Emulator Android: `http://10.0.2.2:3000`; HP fisik: IP LAN komputer atau URL tunnel |
| `SERVER_URL_API_PROD` | build release | URL Service PoC/produksi — **wajib HTTPS** bila data asli dipakai |

Nilai `.env` ikut ter-bundle: ubah `.env` → build ulang aplikasi (Metro reload saja tidak cukup).

## Menjalankan (Android)

```bash
npm install
npm start                 # Metro, biarkan di terminal sendiri
npm run android           # build debug ke emulator/HP
npm run lint
```

APK release: `cd android && ./gradlew assembleRelease` → `android/app/build/outputs/apk/release/GHRIS-<versi>-release-<tanggal>.apk`.

## Push notification

`android/app/google-services.json` harus berasal dari project Firebase yang sama dengan service account di
`.env` Service (`FIREBASE_SERVICE_ACCOUNT_BASE64`). iOS belum dikonfigurasi (`GoogleService-Info.plist`
belum ada) dan belum pernah diuji.

## Build dan pengujian perangkat

- **Signing:** varian `release` masih memakai `signingConfigs.debug` (`android/app/build.gradle`). Untuk
  sideload PoC masih bisa dipakai; untuk Play Store buat keystore release dan simpan di luar repo.
- Uji di HP nyata: kamera/galeri (foto nota), unggah di jaringan lambat, notifikasi saat aplikasi
  tertutup, logout setelah reset password.
- Lingkup distribusi dan penerimaan mengikuti [rancangan sistem](../Doc/RANCANGAN-SISTEM.md#demo);
  pekerjaan di luar PoC tercantum pada §1.5 dokumen tersebut.
