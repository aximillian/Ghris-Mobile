/* eslint-env node */
// `npm run log:android` — terminal khusus log API GhrisMob (build debug).
// Menyalakan server log lokal dan `adb reverse` agar emulator/HP (USB) bisa
// mengirim ke localhost:<port> komputer ini. Pasangan src/infrastructure/logger/ApiLogger.js.
//
//   npm run log:android              tampilkan request & response beserta body
//   npm run log:android -- --no-body hanya baris ringkas (method, url, status, durasi)
const http = require("http");
const path = require("path");
const fs = require("fs");
const {execFile} = require("child_process");

const PORT = 8099; // sama dengan API_LOG_PORT di ApiLogger.js
const SHOW_BODY = !process.argv.includes("--no-body");
const MAX_BODY = 2000;

const c = (code, s) => `\x1b[${code}m${s}\x1b[0m`;
const dim = s => c(2, s);
const pad = n => String(n).padStart(2, "0");
const clock = t => {
  const d = new Date(t || Date.now());
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};

function adbPath() {
  const sdk =
    process.env.ANDROID_HOME ||
    process.env.ANDROID_SDK_ROOT ||
    (process.env.LOCALAPPDATA &&
      path.join(process.env.LOCALAPPDATA, "Android", "Sdk"));
  const exe = process.platform === "win32" ? "adb.exe" : "adb";
  const candidate = sdk && path.join(sdk, "platform-tools", exe);
  return candidate && fs.existsSync(candidate) ? candidate : "adb";
}

// Diulang berkala: reverse hilang saat emulator/HP dicabut atau di-restart.
let reverseOk = null;
function ensureReverse() {
  execFile(adbPath(), ["reverse", `tcp:${PORT}`, `tcp:${PORT}`], err => {
    const ok = !err;
    if (ok !== reverseOk) {
      console.log(
        ok
          ? c(32, `● adb reverse tcp:${PORT} aktif — perangkat terhubung`)
          : c(
              33,
              "○ Belum ada perangkat Android (adb reverse gagal). Menunggu...",
            ),
      );
      reverseOk = ok;
    }
  });
}

function body(data) {
  if (!SHOW_BODY || data === undefined || data === null || data === "") {
    return "";
  }
  let text = typeof data === "string" ? data : JSON.stringify(data, null, 2);
  if (text.length > MAX_BODY) {
    text = `${text.slice(0, MAX_BODY)}\n… (${
      text.length - MAX_BODY
    } karakter dipotong)`;
  }
  return (
    "\n" +
    text
      .split("\n")
      .map(l => dim("    " + l))
      .join("\n")
  );
}

function statusColor(status) {
  if (!status) {
    return 31;
  }
  if (status >= 500) {
    return 31;
  }
  if (status >= 400) {
    return 33;
  }
  return 32;
}

function print(e) {
  const t = dim(clock(e.time));
  const ms = e.durationMs != null ? dim(` ${e.durationMs}ms`) : "";
  const target = `${e.method || ""} ${e.url || ""}`.trim();
  switch (e.kind) {
    case "request":
      console.log(
        `${t} ${c(36, "→")} ${target}${
          e.hasAuth ? "" : dim(" (tanpa token)")
        }${body(e.data)}`,
      );
      break;
    case "response":
      console.log(
        `${t} ${c(statusColor(e.status), "←")} ${c(
          statusColor(e.status),
          e.status,
        )} ${target}${ms}${body(e.data)}`,
      );
      break;
    case "error":
      console.log(
        `${t} ${c(31, "✖")} ${c(31, e.status || "NETWORK")} ${target}${ms} ${c(
          31,
          e.message || "",
        )}${body(e.data)}`,
      );
      break;
    default:
      console.log(`${t} ${dim("•")} ${e.message || JSON.stringify(e)}`);
  }
}

const server = http.createServer((req, res) => {
  if (req.method !== "POST" || req.url !== "/log") {
    res.writeHead(404).end();
    return;
  }
  let raw = "";
  req.on("data", chunk => {
    raw += chunk;
  });
  req.on("end", () => {
    try {
      print(JSON.parse(raw));
    } catch {
      console.log(dim(`(entri log tidak terbaca) ${raw.slice(0, 200)}`));
    }
    res.writeHead(204).end();
  });
});

server.on("error", err => {
  console.error(
    err.code === "EADDRINUSE"
      ? c(
          31,
          `Port ${PORT} sudah dipakai — mungkin log:android sudah terbuka di terminal lain.`,
        )
      : err,
  );
  process.exit(1);
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(
    c(1, `GhrisMob API log — localhost:${PORT}`) +
      dim(
        SHOW_BODY
          ? "  (body ditampilkan; --no-body untuk ringkas)"
          : "  (ringkas)",
      ),
  );
  console.log(
    dim(
      "Hanya build debug. Data sensitif (password, token, OTP) sudah disamarkan di aplikasi. Ctrl+C untuk berhenti.\n",
    ),
  );
  ensureReverse();
  setInterval(ensureReverse, 5000);
});
