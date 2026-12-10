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

// Notifikasi terbaru dan jumlah belum dibaca.
export async function getNotifications(page = 1, limit = 10) {
  const response = await httpClient.post("/notification/my-list", {
    page: page,
    limit: limit,
  });
  const items = [];
  for (const row of response.data.notifications) {
    items.push(mapNotification(row));
  }
  return {
    items: items,
    unreadCount: response.data.unreadCount,
    hasMore: response.data.hasMore,
  };
}

// Jumlah notifikasi yang belum dibaca, untuk badge lonceng.
export async function getUnreadCount() {
  const response = await httpClient.post("/notification/my-list", {
    countOnly: true,
  });
  return response.data.unreadCount;
}

// Tandai satu notifikasi dibaca.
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
