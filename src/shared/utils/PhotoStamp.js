import Marker, {ImageFormat, Position} from "react-native-image-marker";
import {ServerClock} from "./ServerClock";

// Tambah nol di depan angka satu digit, contoh 5 jadi "05".
function pad(number) {
  return String(number).padStart(2, "0");
}

// Nama zona waktu Indonesia.
function zoneLabel(date) {
  const offsetHours = -date.getTimezoneOffset() / 60;
  const zones = {7: "WIB", 8: "WITA", 9: "WIT"};
  if (zones[offsetHours]) {
    return zones[offsetHours];
  }
  let sign = "";
  if (offsetHours >= 0) {
    sign = "+";
  }
  return `GMT${sign}${offsetHours}`;
}

// Format waktu stempel, contoh "06/08/2025 08:30:15 WIB".
function formatStampTime(date) {
  const day = pad(date.getDate());
  const month = pad(date.getMonth() + 1);
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  const seconds = pad(date.getSeconds());
  const dateText = `${day}/${month}/${date.getFullYear()}`;
  return `${dateText} ${hours}:${minutes}:${seconds} ${zoneLabel(date)}`;
}

// Pastikan awalan file://.
function toFileUri(uri) {
  if (/^(file|content):\/\//.test(uri)) {
    return uri;
  }
  return `file://${uri}`;
}

// Cetak stempel ke foto.
export async function stampPhoto(asset, workerName) {
  // Ambil jam Service sebelum mencetak.
  let synced = await ServerClock.sync();
  if (!synced) {
    synced = ServerClock.isSynced();
  }
  if (!synced) {
    throw new Error(
      "Couldn't get the time. Check your internet and take the photo again.",
    );
  }

  const lines = [formatStampTime(ServerClock.now())];
  if (workerName) {
    lines.push(workerName);
  }

  // Ukuran huruf stempel.
  let width = 0;
  if (asset.width) {
    width = asset.width;
  }
  let height = 0;
  if (asset.height) {
    height = asset.height;
  }
  let shortSide = Math.min(width, height);
  if (!shortSide) {
    shortSide = 1080;
  }
  const fontSize = Math.round(shortSide * 0.035);
  const margin = Math.round(fontSize * 0.8);
  const srcUri = toFileUri(asset.uri);

  const result = await Marker.markText({
    backgroundImage: {src: srcUri},
    watermarkTexts: [
      {
        text: lines.join("\n"),
        position: {position: Position.bottomRight, X: margin, Y: margin},
        style: {
          color: "#FFFFFF",
          fontSize: fontSize,
          bold: true,
          textBackgroundStyle: {
            color: "#00000099",
            paddingX: Math.round(fontSize * 0.5),
            paddingY: Math.round(fontSize * 0.3),
          },
        },
      },
    ],
    saveFormat: ImageFormat.jpg,
    quality: 85,
  });

  const uri = toFileUri(result.uri);
  return {
    ...asset,
    uri: uri,
    type: "image/jpeg",
    fileName: uri.split("/").pop(),
  };
}
