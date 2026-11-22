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

// ID channel notifikasi.
const CHANNEL_ID = "ghris-default";

let channelCreated = false;
// Fungsi berhenti mendengar push.
let foregroundUnsubscribe = null;
let tokenRefreshUnsubscribe = null;
// Naik setiap push dilepas.
let generation = 0;
// Tujuan notifikasi yang tertunda.
let pendingData = null;

// ===== Tampilan push saat app terbuka =====

// Siapkan notifikasi lokal.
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

// Tampilkan push saat app terbuka.
function displayNotification(remoteMessage) {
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

// Push masuk saat app terbuka.
export function setupForegroundHandler() {
  if (foregroundUnsubscribe) {
    return foregroundUnsubscribe;
  }
  foregroundUnsubscribe = messaging().onMessage(async remoteMessage => {
    displayNotification(remoteMessage);
    emitNotificationsChanged();
  });
  return foregroundUnsubscribe;
}

// ===== Token HP =====

// Kirim token push HP ini ke Service.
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

// Ambil token, coba lagi kalau gagal.
async function getTokenWithRetry() {
  const maxAttempts = 4;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await messaging().getToken();
    } catch (error) {
      const isTemporary = String(error.message).includes(
        "SERVICE_NOT_AVAILABLE",
      );
      if (!isTemporary || attempt === maxAttempts) {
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
  return tokenRefreshUnsubscribe !== null;
}

// Daftarkan HP ini untuk push.
export async function registerFcm() {
  const myGeneration = generation;
  try {
    const permission = await checkNotificationPermission();
    if (permission !== "granted" || myGeneration !== generation) {
      return;
    }
    const token = await getTokenWithRetry();
    // Jangan kirim token setelah logout.
    if (!token || myGeneration !== generation) {
      return;
    }
    await sendTokenToBackend(token);
    if (myGeneration !== generation) {
      return;
    }
    // Token bisa berubah, jadi kirim ulang setiap kali berubah.
    if (!tokenRefreshUnsubscribe) {
      tokenRefreshUnsubscribe = messaging().onTokenRefresh(newToken => {
        sendTokenToBackend(newToken);
      });
    }
  } catch (error) {
    Logger.error("registerFcm error:", error);
  }
}

// Hapus token di HP ini.
async function removeLocalPushToken() {
  generation = generation + 1;
  try {
    if (tokenRefreshUnsubscribe) {
      tokenRefreshUnsubscribe();
      tokenRefreshUnsubscribe = null;
    }
    await messaging().deleteToken();
  } catch (error) {
    Logger.warn("deleteToken warning:", error);
  }
}

// Logout biasa.
export async function unregisterFcm() {
  pendingData = null;
  try {
    await httpClient.post(API_ENDPOINTS.NOTIFICATION.CLEAR_TOKEN, {});
  } catch (error) {
    Logger.error("Failed to clear FCM token:", error);
  }
  await removeLocalPushToken();
}

// Sesi habis.
export async function stopPushLocal() {
  await removeLocalPushToken();
}

// ===== Tujuan saat notifikasi diketuk =====

// Layar tujuan notifikasi.
export function targetOf(data) {
  let type = "";
  if (data.type) {
    type = String(data.type);
  }
  let action = "";
  if (data.action) {
    action = String(data.action);
  }
  const referenceId = data.referenceId;

  // Pengajuan baru ke Lead.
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

// Tandai notifikasi dibaca.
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

// Buka layar tujuan push.
async function navigateFromData(data) {
  if (!data || !data.type) {
    return;
  }
  const token = await SecureStorage.getToken();
  let isLoggedIn = false;
  if (token && !isTokenExpired(token)) {
    isLoggedIn = true;
  }
  if (!navigationRef.isReady() || !isLoggedIn) {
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

// Buka tujuan yang tertunda.
export function flushPendingNotification() {
  if (!pendingData) {
    return;
  }
  const data = pendingData;
  pendingData = null;
  navigateFromData(data);
}

// Notifikasi diketuk.
export async function setupNotificationOpenHandlers() {
  messaging().onNotificationOpenedApp(remoteMessage => {
    if (remoteMessage && remoteMessage.data) {
      navigateFromData(remoteMessage.data);
    }
  });

  const initialMessage = await messaging().getInitialNotification();
  if (initialMessage && initialMessage.data) {
    navigateFromData(initialMessage.data);
  }
}
