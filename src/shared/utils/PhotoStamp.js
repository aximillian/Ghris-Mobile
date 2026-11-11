import Marker, {ImageFormat, Position} from "react-native-image-marker";
import {ServerClock} from "./ServerClock";

const pad = n => String(n).padStart(2, "0");

// Label zona waktu Indonesia; di luar itu pakai GMT±x.
const zoneLabel = date => {
  const offsetHours = -date.getTimezoneOffset() / 60;
  const zones = {7: "WIB", 8: "WITA", 9: "WIT"};
  if (zones[offsetHours]) {
    return zones[offsetHours];
  }
  return `GMT${offsetHours >= 0 ? "+" : ""}${offsetHours}`;
};

// 'DD/MM/YYYY HH:mm:ss WIB'
export const formatStampTime = date =>
  `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()} ` +
  `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(
    date.getSeconds(),
  )} ` +
  zoneLabel(date);

// Cetak tanggal & waktu (jam server) + nama Worker di kiri bawah foto kamera.
// Menerima & mengembalikan asset react-native-image-picker ({uri, type,
// fileName, width, height}) supaya alur upload di layar tidak berubah.
// Melempar error bila waktu server tidak bisa dipastikan — foto tanpa stempel
// yang valid tidak boleh lolos.
export async function stampPhoto(asset, workerName) {
  // Sinkron ulang tepat sebelum mencetak: menutup celah jam HP diubah setelah
  // form dibuka. Bila gagal, pakai selisih dari saat form dibuka.
  const synced = (await ServerClock.sync()) || ServerClock.isSynced();
  if (!synced) {
    throw new Error(
      "Unable to get server time. Check your connection and take the photo again.",
    );
  }

  const lines = [formatStampTime(ServerClock.now())];
  if (workerName) {
    lines.push(workerName);
  }

  // Ukuran relatif terhadap sisi terpendek foto, supaya sama terbacanya di
  // potret maupun lanskap dan di resolusi kamera apa pun.
  const shortSide = Math.min(asset.width || 0, asset.height || 0) || 1080;
  const fontSize = Math.round(shortSide * 0.035);
  const margin = Math.round(fontSize * 0.8);
  const srcUri = /^(file|content):\/\//.test(asset.uri)
    ? asset.uri
    : `file://${asset.uri}`;

  const result = await Marker.markText({
    backgroundImage: {src: srcUri},
    watermarkTexts: [
      {
        text: lines.join("\n"),
        position: {position: Position.bottomLeft, X: margin, Y: margin},
        style: {
          color: "#FFFFFF",
          fontSize,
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

  const uri = /^(file|content):\/\//.test(result.uri)
    ? result.uri
    : `file://${result.uri}`;
  return {
    ...asset,
    uri,
    type: "image/jpeg",
    fileName: uri.split("/").pop(),
  };
}
