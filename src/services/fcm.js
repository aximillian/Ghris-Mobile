// Push notification: daftarkan token HP ke Service, tampilkan push saat app terbuka, dan buka layar tujuan saat diketuk.
import messaging from "@react-native-firebase/messaging";
import PushNotification, {Importance} from "react-native-push-notification";
import {httpClient} from "../infrastructure/http/HttpClient";
import {Logger} from "../infrastructure/logger/Logger";
import {API_ENDPOINTS} from "../shared/constants/ApiConstants";
import {
  navigationRef,
  navigate,
} from "../presentation/navigation/NavigationService";
import {checkNotificationPermission} from "../infrastructure/permissions/permissions";
import {SecureStorage} from "../infrastructure/storage/SecureStorage";
import {isTokenExpired} from "../shared/utils/jwt";
import {emitNotificationsChanged} from "../shared/utils/notificationEvents";

// ID channel notifikasi, harus sama dengan default_notification_channel_id di AndroidManifest.xml.
const CHANNEL_ID = "ghris-default";

let channelCreated = false;
let foregroundUnsub = null;
let tokenRefreshUnsub = null;
// Naik setiap push dilepas (logout atau sesi habis). registerFcm yang dimulai sebelumnya berhenti sendiri.
let generation = 0;
// Tujuan dari notifikasi yang diketuk sebelum navigasi siap atau sebelum login.
let pendingData = null;

// ===== Tampilan push saat app terbuka =====

// Siapkan library tampilan notifikasi lokal dan channel-nya. Firebase yang menerima pesan.
export function configurePushNotifications() {
  PushNotification.configure({
    // Notifikasi lokal yang diketuk saat app terbuka.
    onNotification: notification => {
      if (notification && notification.userInteraction) {
        let data = notification.data;
        if (!data) {
          data = {};
        }
        navigateFromData(data);
      }
    },
    // Izin diminta sendiri lewat useNotificationPrompt.
    requestPermissions: false,
    popInitialNotification: false,
  });

  if (!channelCreated) {
    PushNotification.createChannel(
      {
        channelId: CHANNEL_ID,
        channelName: "GHRIS Notifications",
        channelDescription: "Approvals and updates from GHRIS",
        importance: Importance.HIGH,
        vibrate: true,
      },
      created => Logger.info(`Notification channel ${CHANNEL_ID}: ${created}`),
    );
    channelCreated = true;
  }
}

// Tampilkan push sebagai notifikasi sistem walaupun app sedang terbuka.
export function displayNotification(remoteMessage) {
  let notification = {};
  let data = {};
  if (remoteMessage && remoteMessage.notification) {
    notification = remoteMessage.notification;
  }
  if (remoteMessage && remoteMessage.data) {
    data = remoteMessage.data;
  }
  let title = notification.title;
  if (!title) {
    title = "GHRIS";
  }
  let body = notification.body;
  if (!body) {
    body = "";
  }
  PushNotification.localNotification({
    channelId: CHANNEL_ID,
    title: title,
    message: body,
    userInfo: data,
    playSound: true,
    soundName: "default",
  });
}

// Push masuk saat app terbuka: tampilkan, lalu kabari lonceng supaya jumlahnya dimuat ulang.
export function setupForegroundHandler() {
  if (foregroundUnsub) {
    return foregroundUnsub;
  }
  foregroundUnsub = messaging().onMessage(async remoteMessage => {
    displayNotification(remoteMessage);
    emitNotificationsChanged();
  });
  return foregroundUnsub;
}

// ===== Token HP =====

async function sendTokenToBackend(token) {
  try {
    await httpClient.post(API_ENDPOINTS.NOTIFICATION.REGISTER_TOKEN, {
      FcmToken: token,
    });
    Logger.info("FCM token registered");
  } catch (error) {
    Logger.error("Failed to register FCM token:", error);
  }
}

// Ambil token. Kegagalan SERVICE_NOT_AVAILABLE biasanya sementara, jadi dicoba lagi setelah 2, 4, lalu 8 detik.
async function getTokenWithRetry() {
  const maxAttempts = 4;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await messaging().getToken();
    } catch (error) {
      const transient = String(error.message).includes("SERVICE_NOT_AVAILABLE");
      if (!transient || attempt === maxAttempts) {
        throw error;
      }
      const delay = 1000 * Math.pow(2, attempt);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  return null;
}

// Push HP ini sudah terdaftar dan sedang mendengar token baru.
export function isPushRegistered() {
  return tokenRefreshUnsub !== null;
}

// Daftarkan HP ini untuk push. Hanya memeriksa izin, tidak bertanya.
// Dipanggil setelah login, saat app dibuka dengan sesi, dan setelah izin diberikan.
export async function registerFcm() {
  const mine = generation;
  try {
    const permission = await checkNotificationPermission();
    if (permission !== "granted" || mine !== generation) {
      return;
    }
    const token = await getTokenWithRetry();
    // Logout terjadi selagi menunggu token: jangan kirim token ke akun yang sudah keluar.
    if (!token || mine !== generation) {
      return;
    }
    await sendTokenToBackend(token);
    if (mine !== generation) {
      return;
    }
    // Token bisa berubah; kirim ulang setiap kali berubah.
    if (!tokenRefreshUnsub) {
      tokenRefreshUnsub = messaging().onTokenRefresh(newToken => {
        sendTokenToBackend(newToken);
      });
    }
  } catch (error) {
    Logger.error("registerFcm error:", error);
  }
}

// Berhenti mendengar token baru lalu hapus token di HP ini. registerFcm yang sedang berjalan ikut berhenti.
async function removeLocalPushToken() {
  generation = generation + 1;
  try {
    if (tokenRefreshUnsub) {
      tokenRefreshUnsub();
      tokenRefreshUnsub = null;
    }
    await messaging().deleteToken();
  } catch (error) {
    Logger.warn("deleteToken warning:", error);
  }
}

// Logout biasa: Service menghapus token dulu (butuh login), lalu token di HP dihapus.
export async function unregisterFcm() {
  pendingData = null;
  try {
    await httpClient.post(API_ENDPOINTS.NOTIFICATION.CLEAR_TOKEN, {});
  } catch (error) {
    Logger.error("Failed to clear FCM token:", error);
  }
  await removeLocalPushToken();
}

// Sesi habis (401): Service tidak bisa dipanggil lagi, jadi cukup hapus token di HP.
export async function stopPushLocal() {
  await removeLocalPushToken();
}

// ===== Tujuan saat notifikasi diketuk =====

// Layar tujuan dari type dan action, sama untuk push dan kotak notifikasi. Hasilnya {name, params} atau null.
export function targetOf(data) {
  const type = String(data.type || "");
  const action = String(data.action || "");
  const referenceId = data.referenceId;

  // Pengajuan baru dikirim ke Lead: buka Approval di segmen jenisnya.
  if (action === "created") {
    return {name: "Approval", params: {initialTabKey: type}};
  }
  if (type === "attendance") {
    return {name: "AttendanceDetail", params: {attendanceId: referenceId}};
  }
  if (type === "leave") {
    return {name: "LeaveDetail", params: {leaveRequestId: referenceId}};
  }
  if (type === "reimbursement") {
    return {
      name: "ReimbursementDetail",
      params: {reimbursementId: referenceId},
    };
  }
  if (type === "approval") {
    return {name: "Approval", params: {}};
  }
  if (type === "document") {
    return {name: "MyDocuments", params: {}};
  }
  if (type === "team" && action === "member_joined") {
    return {name: "Home", params: {screen: "Feedback"}};
  }
  if (type === "team" || type === "account") {
    return {name: "Home", params: {}};
  }
  return null;
}

// Tandai satu notifikasi dibaca. Gagal tidak apa-apa, notifikasinya tetap terlihat di kotak notifikasi.
async function markRead(notificationId) {
  try {
    await httpClient.post("/notification/mark-read", {
      NotificationId: notificationId,
    });
  } catch (error) {
    Logger.warn("Failed to mark notification as read:", error);
  }
  emitNotificationsChanged();
}

// Buka layar tujuan dari data push. Kalau navigasi belum siap atau belum login, tujuannya disimpan dulu.
export async function navigateFromData(data) {
  if (!data || !data.type) {
    return;
  }
  const token = await SecureStorage.getToken();
  const loggedIn = Boolean(token) && !isTokenExpired(token);
  if (!navigationRef.isReady() || !loggedIn) {
    pendingData = data;
    return;
  }
  const target = targetOf(data);
  if (data.notificationId) {
    markRead(data.notificationId);
  }
  if (target) {
    navigate(target.name, target.params);
  }
}

// Buka tujuan yang tertunda. Dipanggil saat layar utama (setelah login) tampil.
export function flushPendingNotification() {
  if (!pendingData) {
    return;
  }
  const data = pendingData;
  pendingData = null;
  navigateFromData(data);
}

// Notifikasi diketuk saat app di background, atau app dibuka dari notifikasi saat tertutup.
export function setupNotificationOpenHandlers() {
  messaging().onNotificationOpenedApp(remoteMessage => {
    if (remoteMessage && remoteMessage.data) {
      navigateFromData(remoteMessage.data);
    }
  });

  messaging()
    .getInitialNotification()
    .then(remoteMessage => {
      if (remoteMessage && remoteMessage.data) {
        navigateFromData(remoteMessage.data);
      }
    });
}
