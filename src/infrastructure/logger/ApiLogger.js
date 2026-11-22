// Port ini sama dengan PORT di scripts/log-android.js.
const API_LOG_PORT = 8099;
const ENDPOINT = `http://localhost:${API_LOG_PORT}/log`;

// Kirim satu entri log.
async function send(entry) {
  if (!__DEV__) {
    return;
  }
  entry.time = Date.now();
  try {
    await fetch(ENDPOINT, {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify(entry),
    });
  } catch (err) {
    // Log bukan bagian fungsi aplikasi, jadi kegagalan diabaikan.
  }
}

export const ApiLogger = {
  // Catat pesan bebas, contoh "Token sesi dipasang".
  info(message) {
    send({kind: "info", message: message});
  },

  // Catat request yang dikirim.
  request(entry) {
    send({
      kind: "request",
      method: entry.method,
      url: entry.url,
      data: entry.data,
      hasAuth: entry.hasAuth,
    });
  },

  // Catat balasan yang berhasil.
  response(entry) {
    send({
      kind: "response",
      method: entry.method,
      url: entry.url,
      status: entry.status,
      durationMs: entry.durationMs,
      data: entry.data,
    });
  },

  // Catat request yang gagal.
  error(entry) {
    send({
      kind: "error",
      method: entry.method,
      url: entry.url,
      status: entry.status,
      durationMs: entry.durationMs,
      message: entry.message,
      data: entry.data,
    });
  },
};
