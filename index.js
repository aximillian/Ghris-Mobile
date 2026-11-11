/**
 * @format
 */

import {AppRegistry} from "react-native";
import messaging from "@react-native-firebase/messaging";
import App from "./App";
import {name as appName} from "./app.json";

// Handler pesan FCM saat app di background/quit. Wajib didaftarkan di luar
// komponen React (headless). Bila payload berisi `notification`, sistem
// menampilkannya otomatis di tray; di sini hanya untuk pemrosesan data/log.
messaging().setBackgroundMessageHandler(async remoteMessage => {
  console.log("📨 [BG] FCM message:", remoteMessage?.data);
});

AppRegistry.registerComponent(appName, () => App);
