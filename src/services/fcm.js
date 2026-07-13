import {Platform, PermissionsAndroid} from 'react-native';
import messaging from '@react-native-firebase/messaging';
import PushNotification, {Importance} from 'react-native-push-notification';
import {diContainer} from '../di/container';
import {Logger} from '../infrastructure/logger/Logger';
import {API_ENDPOINTS} from '../shared/constants/ApiConstants';
import {navigate} from '../presentation/navigation/NavigationService';

// ID channel notifikasi (harus sama dengan default_notification_channel_id
// di AndroidManifest.xml agar notifikasi background memakai channel ini).
const CHANNEL_ID = 'ghris-default';

// Peta `data.type` dari push -> screen daftar terkait.
const SCREEN_BY_TYPE = {
  leave: 'Leave',
  reimbursement: 'Reimbursement',
  attendance: 'Attendance',
};

let channelCreated = false;
let foregroundUnsub = null;
let tokenRefreshUnsub = null;

// Reuse instance HttpClient yang sudah ada (base URL + interceptor auth Bearer).
const http = () => diContainer.resolve('HttpClient');

// ── react-native-push-notification: konfigurasi + channel (DISPLAY saja) ──────
// Firebase yang menerima pesan; library ini hanya untuk menampilkan notifikasi
// lokal saat foreground.
export function configurePushNotifications() {
  PushNotification.configure({
    // Tap pada notifikasi lokal (foreground) -> navigasi sesuai data.
    onNotification: notification => {
      if (notification?.userInteraction) {
        navigateFromData(notification.data || {});
      }
    },
    // Izin diminta manual via PermissionsAndroid; pesan remote ditangani firebase.
    requestPermissions: false,
    popInitialNotification: false,
  });

  if (!channelCreated) {
    PushNotification.createChannel(
      {
        channelId: CHANNEL_ID,
        channelName: 'GHRIS Notifications',
        channelDescription: 'Notifikasi persetujuan & pengingat GHRIS',
        importance: Importance.HIGH,
        vibrate: true,
      },
      created =>
        Logger.info(`🔔 Notification channel '${CHANNEL_ID}' created=${created}`),
    );
    channelCreated = true;
  }
}

// ── Izin notifikasi (Android 13+ / API 33) ───────────────────────────────────
export async function requestNotificationPermission() {
  if (Platform.OS !== 'android') return true;
  if (Platform.Version >= 33) {
    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
      );
      const ok = granted === PermissionsAndroid.RESULTS.GRANTED;
      Logger.info(`🔔 POST_NOTIFICATIONS granted=${ok}`);
      return ok;
    } catch (error) {
      Logger.error('❌ requestNotificationPermission error:', error);
      return false;
    }
  }
  // < API 33 tidak butuh runtime permission untuk notifikasi.
  return true;
}

// ── Kirim/segarkan token ke backend ──────────────────────────────────────────
async function sendTokenToBackend(token) {
  try {
    await http().post(API_ENDPOINTS.NOTIFICATION.REGISTER_TOKEN, {
      FcmToken: token,
    });
    Logger.info('✅ FCM token registered ke backend');
  } catch (error) {
    Logger.error('❌ Gagal register FCM token ke backend:', error);
  }
}

// ── registerFcm: izin -> getToken -> POST register-token -> dengarkan refresh ──
// Dipanggil setelah login sukses, dan saat app start bila user sudah login.
export async function registerFcm() {
  try {
    const allowed = await requestNotificationPermission();
    if (!allowed) {
      Logger.warn('🔕 Izin notifikasi ditolak — lewati registrasi FCM');
      return;
    }

    const token = await messaging().getToken();
    Logger.info('🔑 FCM token diperoleh');
    if (token) {
      await sendTokenToBackend(token);
    }

    // Token bisa berubah; kirim ulang setiap refresh.
    if (!tokenRefreshUnsub) {
      tokenRefreshUnsub = messaging().onTokenRefresh(newToken => {
        Logger.info('♻️ FCM token refreshed');
        sendTokenToBackend(newToken);
      });
    }
  } catch (error) {
    Logger.error('❌ registerFcm error:', error);
  }
}

// ── unregisterFcm: panggil /clear-token SEBELUM token lokal dihapus saat logout.
// (Endpoint butuh header Authorization, jadi harus dijalankan selagi token ada.)
export async function unregisterFcm() {
  try {
    await http().post(API_ENDPOINTS.NOTIFICATION.CLEAR_TOKEN, {});
    Logger.info('✅ FCM token cleared di backend');
  } catch (error) {
    Logger.error('❌ Gagal clear FCM token di backend:', error);
  } finally {
    try {
      if (tokenRefreshUnsub) {
        tokenRefreshUnsub();
        tokenRefreshUnsub = null;
      }
      await messaging().deleteToken();
    } catch (error) {
      Logger.warn('⚠️ deleteToken warning:', error);
    }
  }
}

// ── Tampilkan notifikasi saat FOREGROUND via react-native-push-notification ───
export function displayNotification(remoteMessage) {
  const {notification, data} = remoteMessage || {};
  const title = notification?.title || data?.title || 'GHRIS';
  const body = notification?.body || data?.body || '';

  PushNotification.localNotification({
    channelId: CHANNEL_ID,
    title,
    message: body,
    userInfo: data || {},
    playSound: true,
    soundName: 'default',
  });
}

// ── Handler pesan FOREGROUND ──────────────────────────────────────────────────
export function setupForegroundHandler() {
  if (foregroundUnsub) return foregroundUnsub;
  foregroundUnsub = messaging().onMessage(async remoteMessage => {
    Logger.info('📥 FCM foreground message diterima');
    displayNotification(remoteMessage);
  });
  return foregroundUnsub;
}

// ── Navigasi berdasarkan payload data ─────────────────────────────────────────
export function navigateFromData(data) {
  if (!data || !data.type) return;
  const type = String(data.type).toLowerCase();

  // action:'created' -> notifikasi ini dikirim ke Lead (approver), bukan ke
  // pengaju, jadi arahkan ke tab approval yang relevan, bukan list milik TK.
  if (data.action === 'created') {
    Logger.info(`➡️ Navigasi ke Approval (tab=${type})`);
    navigate('Approval', {initialTabKey: type});
    return;
  }

  const screen = SCREEN_BY_TYPE[type];
  if (!screen) {
    Logger.warn('🤷 Tipe notifikasi tidak dikenali:', data.type);
    return;
  }
  Logger.info(`➡️ Navigasi ke ${screen} (referenceId=${data.referenceId})`);
  navigate(screen, {
    referenceId: data.referenceId,
    action: data.action,
  });
}

// ── Tap notifikasi saat app di BACKGROUND atau QUIT ───────────────────────────
export function setupNotificationOpenHandlers() {
  // App di background -> user menekan notifikasi.
  messaging().onNotificationOpenedApp(remoteMessage => {
    Logger.info('📲 Notifikasi dibuka (background)');
    navigateFromData(remoteMessage?.data || {});
  });

  // App dari keadaan quit (cold start) -> dibuka via notifikasi.
  messaging()
    .getInitialNotification()
    .then(remoteMessage => {
      if (remoteMessage) {
        Logger.info('📲 Notifikasi dibuka (quit/cold start)');
        // Beri jeda agar NavigationContainer sempat mount sebelum navigasi.
        setTimeout(() => navigateFromData(remoteMessage.data || {}), 1200);
      }
    });
}
