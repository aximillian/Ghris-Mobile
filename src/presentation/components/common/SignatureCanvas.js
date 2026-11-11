import RNFS from "react-native-fs";
import React, {useRef} from "react";
import {Platform, PermissionsAndroid} from "react-native";
import {View, TouchableOpacity, Text, StyleSheet} from "react-native";
import SignatureCapture from "react-native-signature-capture";
import {MediaStore} from "../../../shared/utils/MediaStore";
import {COLORS} from "../../theme/colors";

import {RADIUS} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";
const SignatureCanvas = ({onSave, onCancel, snackbar}) => {
  const ref = useRef();

  // Minta izin storage (Android 10 ke bawah)
  const requestStoragePermission = async () => {
    if (Platform.OS === "android" && Platform.Version < 30) {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    }
    return true;
  };

  const handleSaveEvent = async result => {
    if (result && result.pathName) {
      try {
        const hasPermission = await requestStoragePermission();
        if (!hasPermission) {
          snackbar.showWarning("Cannot save image without permission.");
          onSave("");
          return;
        }

        const fileName = `signature_${Date.now()}.png`;
        let destPath = result.pathName;

        if (Platform.OS === "android" && Platform.Version >= 30) {
          // Android 11+ gunakan MediaStore
          destPath = await MediaStore(result.pathName, fileName);
        } else if (Platform.OS === "android") {
          // Android 10 kebawah copy ke folder publik
          const publicDir = "/storage/emulated/0/Signature";
          destPath = `${publicDir}/${fileName}`;
          if (!(await RNFS.exists(publicDir))) {
            await RNFS.mkdir(publicDir);
          }
          await RNFS.copyFile(result.pathName, destPath);
        }

        // Trigger media scanner agar galeri mendeteksi file baru
        if (Platform.OS === "android") {
          await RNFS.scanFile(destPath);
        }

        // Pastikan file benar-benar ada
        const exists = await RNFS.exists(destPath);
        if (!exists) {
          snackbar.showError("Signature failed to save to gallery.");
          onSave("");
          return;
        }

        snackbar.showSuccess("Signature saved to gallery.");
        onSave(destPath);
      } catch (err) {
        snackbar.showError("Failed to copy signature to gallery.");
        onSave("");
      }
    } else {
      snackbar.showError("Signature failed to save..");
      onSave("");
    }
  };

  const handleSave = () => {
    ref.current?.saveImage();
  };

  const handleReset = () => {
    ref.current?.resetImage();
  };

  return (
    <View style={styles.canvasBox}>
      <SignatureCapture
        style={{flex: 1, height: 300}}
        ref={ref}
        onSaveEvent={handleSaveEvent}
        saveImageFileInExtStorage={true}
        showNativeButtons={false}
        showTitleLabel={false}
        viewMode={"portrait"}
      />

      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tonalButton} onPress={handleReset}>
          <Text style={styles.tonalText}>Redo</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton} onPress={handleSave}>
          <Text style={styles.actionText}>Save</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  canvasBox: {
    width: "100%",
    height: 350,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.separator,
    overflow: "hidden",
    marginBottom: 12,
    position: "relative",
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    padding: 12,
    gap: 8,
    backgroundColor: COLORS.white,
  },
  actionButton: {
    backgroundColor: COLORS.primaryBlue,
    borderRadius: RADIUS.md,
    minHeight: 40,
    justifyContent: "center",
    paddingHorizontal: 18,
  },
  actionText: {
    color: COLORS.onPrimary,
    fontWeight: "600",
    fontSize: TYPOGRAPHY.subheadline.fontSize,
  },
  // Hierarki tombol (B §8): Cancel tersier, Redo tonal, Save primer.
  tonalButton: {
    backgroundColor: COLORS.primaryBlueLight,
    borderRadius: RADIUS.md,
    minHeight: 40,
    justifyContent: "center",
    paddingHorizontal: 18,
  },
  tonalText: {
    color: COLORS.primaryHover,
    fontWeight: "600",
    fontSize: TYPOGRAPHY.subheadline.fontSize,
  },
  cancelButton: {
    backgroundColor: "transparent",
    borderRadius: RADIUS.md,
    minHeight: 40,
    justifyContent: "center",
    paddingHorizontal: 18,
  },
  cancelText: {
    color: COLORS.primaryBlue,
    fontWeight: "600",
    fontSize: TYPOGRAPHY.subheadline.fontSize,
  },
});

export default SignatureCanvas;
