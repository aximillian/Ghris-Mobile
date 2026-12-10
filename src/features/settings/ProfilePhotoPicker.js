import React, {useMemo, useRef, useState} from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {launchCamera, launchImageLibrary} from "react-native-image-picker";
import Avatar from "../../presentation/components/common/Avatar";
import BottomSheet from "../../presentation/components/common/BottomSheet";
import {useCameraPermission} from "../../presentation/hooks/useCameraPermission";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS, CONTROL} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";

const PHOTO_OPTIONS = {
  mediaType: "photo",
  quality: 0.8,
  maxWidth: 1024,
  maxHeight: 1024,
};

// Ambil foto pertama dari hasil.
function firstPhoto(response) {
  if (response.didCancel || response.errorCode) {
    return null;
  }
  if (!response.assets || response.assets.length === 0) {
    return null;
  }
  return response.assets[0];
}

// Pilih foto profil.
function ProfilePhotoPicker(props) {
  const {name, photo, onPick, show} = props;
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const ensureCamera = useCameraPermission(show);
  const [sheetOpen, setSheetOpen] = useState(false);
  const pendingAction = useRef(null);

  // Ubah hasil kamera/galeri jadi berkas yang siap diunggah.
  function keepPhoto(asset) {
    if (!asset) {
      return;
    }
    let fileName = asset.fileName;
    if (!fileName) {
      fileName = "profile.jpg";
    }
    let type = asset.type;
    if (!type) {
      type = "image/jpeg";
    }
    onPick({uri: asset.uri, type: type, name: fileName});
  }

  // Buka kamera setelah izin kamera didapat.
  async function takePhoto() {
    const isAllowed = await ensureCamera("take your profile photo");
    if (!isAllowed) {
      return;
    }
    launchCamera(PHOTO_OPTIONS, response => keepPhoto(firstPhoto(response)));
  }

  // Buka galeri.
  function chooseFromGallery() {
    launchImageLibrary(PHOTO_OPTIONS, response =>
      keepPhoto(firstPhoto(response)),
    );
  }

  // Simpan aksi lalu tutup lembar.
  function chooseAction(action) {
    pendingAction.current = action;
    setSheetOpen(false);
  }

  // Jalankan aksi setelah lembar selesai turun.
  function runPendingAction() {
    const action = pendingAction.current;
    pendingAction.current = null;
    if (action) {
      action();
    }
  }

  // Satu baris aksi dengan ikon.
  function renderAction(icon, label, action) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={() => chooseAction(action)}
        style={({pressed}) => [
          styles.actionRow,
          pressed && {backgroundColor: theme.primaryTonalPressed},
        ]}>
        <View style={styles.actionBadge}>
          <Icon name={icon} size={20} color={theme.primaryBlue} />
        </View>
        <Text style={styles.actionText}>{label}</Text>
      </Pressable>
    );
  }

  return (
    <>
      <TouchableOpacity
        style={styles.avatarWrapper}
        onPress={() => setSheetOpen(true)}
        accessibilityLabel="Change profile photo">
        <Avatar name={name} photo={photo} size={96} />
        <View style={styles.avatarBadge}>
          <Icon name="camera" size={14} color={theme.onPrimary} />
        </View>
      </TouchableOpacity>
      <BottomSheet
        visible={sheetOpen}
        title="Profile photo"
        onClose={() => setSheetOpen(false)}
        onHidden={runPendingAction}>
        <View style={styles.actions}>
          {renderAction("camera", "Take photo", takePhoto)}
          {renderAction("image", "Choose from gallery", chooseFromGallery)}
        </View>
      </BottomSheet>
    </>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    avatarWrapper: {
      alignSelf: "center",
      marginVertical: SPACING.md,
    },
    avatarBadge: {
      position: "absolute",
      bottom: 2,
      right: 2,
      width: 28,
      height: 28,
      borderRadius: RADIUS.full,
      backgroundColor: theme.primaryBlue,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 2,
      borderColor: theme.white,
    },
    actions: {
      paddingHorizontal: SPACING.sm,
    },
    actionRow: {
      minHeight: CONTROL.height,
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.md,
      paddingHorizontal: SPACING.sm,
      paddingVertical: SPACING.sm,
      borderRadius: RADIUS.tile,
    },
    actionBadge: {
      width: 40,
      height: 40,
      borderRadius: RADIUS.tile,
      backgroundColor: theme.primaryBlueLight,
      alignItems: "center",
      justifyContent: "center",
    },
    actionText: {
      ...TYPOGRAPHY.callout,
      fontWeight: "500",
      color: theme.textMain,
      flex: 1,
    },
  });

export default ProfilePhotoPicker;
