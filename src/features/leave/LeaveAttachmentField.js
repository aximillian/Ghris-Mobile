import React, {useState, useMemo} from "react";
import {View, Text, StyleSheet, Image} from "react-native";
import {launchCamera, launchImageLibrary} from "react-native-image-picker";
import Button from "../../presentation/components/common/Button";
import {useCameraPermission} from "../../presentation/hooks/useCameraPermission";
import {usePhotoStamp} from "../../presentation/hooks/usePhotoStamp";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";

// Kolom lampiran cuti.
function LeaveAttachmentField(props) {
  const photo = props.photo;
  const show = props.show;
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const ensureCamera = useCameraPermission(show);
  const stampPhoto = usePhotoStamp();
  const [isStamping, setIsStamping] = useState(false);

  // Kunci tombol kirim saat menstempel.
  function updateStamping(value) {
    setIsStamping(value);
    props.onStampingChange(value);
  }

  // Ambil foto lalu beri stempel.
  async function takePhoto() {
    const allowed = await ensureCamera("take a photo of your leave document");
    if (!allowed) {
      return;
    }
    const result = await launchCamera({
      mediaType: "photo",
      quality: 0.8,
      saveToPhotos: false,
    });
    if (result.didCancel) {
      return;
    }
    if (result.errorCode || !result.assets || result.assets.length === 0) {
      show({
        type: "info",
        variant: "error",
        title: "Couldn't open the camera",
        message: "Try again.",
      });
      return;
    }
    updateStamping(true);
    try {
      const stamped = await stampPhoto(result.assets[0]);
      props.onChange(stamped);
    } catch (error) {
      show({
        type: "info",
        variant: "error",
        title: "Couldn't use this photo",
        message: error.message,
      });
    } finally {
      updateStamping(false);
    }
  }

  // Ambil lampiran dari galeri.
  function choosePhoto() {
    launchImageLibrary({mediaType: "photo", quality: 0.8}, response => {
      if (response.errorCode) {
        show({
          type: "info",
          variant: "error",
          title: "Couldn't open your photos",
          message: "Try again.",
        });
        return;
      }
      if (response.assets && response.assets.length > 0) {
        props.onChange(response.assets[0]);
      }
    });
  }

  return (
    <View style={styles.field}>
      <Text style={styles.label}>Attachment (optional)</Text>
      {photo ? (
        <View style={styles.photoRow}>
          <Image source={{uri: photo.uri}} style={styles.photo} />
          <View style={styles.photoActions}>
            <Button
              title="Change"
              variant="tonal"
              size="small"
              onPress={choosePhoto}
            />
            <Button
              title="Remove"
              variant="tertiary"
              size="small"
              onPress={() => props.onChange(null)}
            />
          </View>
        </View>
      ) : (
        <View style={styles.photoButtons}>
          <Button
            title="Take photo"
            variant="tonal"
            leftIcon="camera"
            loading={isStamping}
            onPress={takePhoto}
            style={styles.flex}
          />
          <Button
            title="Choose from gallery"
            variant="tonal"
            leftIcon="image"
            onPress={choosePhoto}
            style={styles.flex}
          />
        </View>
      )}
    </View>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    flex: {
      flex: 1,
    },
    field: {
      marginBottom: SPACING.md,
    },
    label: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textBody,
      marginBottom: SPACING.xs,
    },
    photoButtons: {
      flexDirection: "row",
      gap: SPACING.sm,
    },
    photoRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.md,
    },
    photo: {
      width: 96,
      height: 96,
      borderRadius: RADIUS.md,
    },
    photoActions: {
      gap: SPACING.xs,
    },
  });

export default LeaveAttachmentField;
