// Log lalu lintas API, dipisah dari log Metro: setiap entri dikirim ke server log
// di komputer pengembang (`npm run log:android`, lihat scripts/log-android.js).
// Hanya di build debug; release tidak mengirim apa pun. Server tidak berjalan →
// entri dibuang diam-diam, aplikasi tidak terpengaruh.
export const API_LOG_PORT = 8099;
const ENDPOINT = `http://localhost:${API_LOG_PORT}/log`;

function send(entry) {
  if (!__DEV__) {
    return;
  }
  try {
    fetch(ENDPOINT, {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({time: Date.now(), ...entry}),
    }).catch(() => {});
  } catch (e) {
    // Payload tidak bisa diserialisasi — abaikan, log bukan bagian fungsi aplikasi.
  }
}

export const ApiLogger = {
  info: message => send({kind: "info", message}),
  request: ({method, url, data, hasAuth}) =>
    send({kind: "request", method, url, data, hasAuth}),
  response: ({method, url, status, durationMs, data}) =>
    send({kind: "response", method, url, status, durationMs, data}),
  error: ({method, url, status, durationMs, message, data}) =>
    send({kind: "error", method, url, status, durationMs, message, data}),
};
