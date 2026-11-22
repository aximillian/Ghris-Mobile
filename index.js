import {AppRegistry} from "react-native";
import messaging from "@react-native-firebase/messaging";
import App from "./App";
import {name as appName} from "./app.json";

// Penerima push saat app di belakang.
messaging().setBackgroundMessageHandler(async remoteMessage => {
  let data;
  if (remoteMessage) {
    data = remoteMessage.data;
  }
  console.log("📨 [BG] FCM message:", data);
});

AppRegistry.registerComponent(appName, () => App);
