import React, {useMemo} from "react";
import {View, StyleSheet, TouchableOpacity} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {launchCamera, launchImageLibrary} from "react-native-image-picker";
import Avatar from "../../presentation/components/common/Avatar";
import {useCameraPermission} from "../../presentation/hooks/useCameraPermission";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS} from "../../presentation/theme/spacing";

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

  // Tampilkan pilihan kamera atau galeri.
  function handlePhotoPress() {
    show({
      type: "actions",
      title: "Profile photo",
      actions: [
        {text: "Take photo", icon: "camera", onPress: takePhoto},
        {
          text: "Choose from gallery",
          icon: "image",
          onPress: chooseFromGallery,
        },
        {text: "Cancel", variant: "cancel", onPress: () => {}},
      ],
    });
  }

  return (
    <TouchableOpacity
      style={styles.avatarWrapper}
      onPress={handlePhotoPress}
      accessibilityLabel="Change profile photo">
      <Avatar name={name} photo={photo} size={96} />
      <View style={styles.avatarBadge}>
        <Icon name="camera" size={14} color={theme.onPrimary} />
      </View>
    </TouchableOpacity>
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
  });

export default ProfilePhotoPicker;
