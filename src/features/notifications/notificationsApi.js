// Panggilan API kotak notifikasi: daftar terbaru, jumlah belum dibaca, dan tandai dibaca.
import {httpClient} from "../../infrastructure/http/HttpClient";

// Ubah satu baris dari Service jadi bentuk yang dipakai layar.
function mapNotification(row) {
  return {
    id: row.NotificationId,
    type: row.Type,
    action: row.Action,
    referenceId: row.ReferenceId,
    title: row.Title,
    body: row.Body,
    readAt: row.ReadAt,
    createdAt: row.createdAt,
  };
}

// 50 notifikasi terbaru dan jumlah yang belum dibaca. Hasilnya {items, unreadCount}.
export async function getNotifications() {
  const response = await httpClient.post("/notification/my-list", {});
  const items = [];
  for (const row of response.data.notifications) {
    items.push(mapNotification(row));
  }
  return {items: items, unreadCount: response.data.unreadCount};
}

// Jumlah notifikasi yang belum dibaca, untuk badge lonceng.
export async function getUnreadCount() {
  const result = await getNotifications();
  return result.unreadCount;
}

// Tandai satu notifikasi dibaca. Hasilnya jumlah yang masih belum dibaca.
export async function markNotificationRead(notificationId) {
  const response = await httpClient.post("/notification/mark-read", {
    NotificationId: notificationId,
  });
  return response.data.unreadCount;
}

// Tandai semua notifikasi milik sendiri dibaca.
export async function markAllNotificationsRead() {
  const response = await httpClient.post("/notification/mark-read", {
    all: true,
  });
  return response.data.unreadCount;
}
