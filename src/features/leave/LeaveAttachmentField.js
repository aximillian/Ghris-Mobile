import {useResponsive} from "../../presentation/theme/responsive";
import {
  shouldStackFields,
  FIELD_LAYOUT,
} from "../../presentation/theme/fieldStyles";
import FieldLabel from "../../presentation/components/common/FieldLabel";
import React, {useState, useMemo} from "react";
import {View, StyleSheet, Image} from "react-native";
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
  const stacked = shouldStackFields(useResponsive());
  const show = props.show;
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const ensureCamera = useCameraPermission(show);
  const stampPhoto = usePhotoStamp();
  const [isStamping, setIsStamping] = useState(false);
  const locked = props.isSending === true || isStamping;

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
      <FieldLabel label="Attachment" optional />
      {photo ? (
        <View style={styles.photoRow}>
          <Image source={{uri: photo.uri}} style={styles.photo} />
          <View style={styles.photoActions}>
            <Button
              disabled={locked}
              title="Change"
              variant="tonal"
              size="small"
              onPress={choosePhoto}
            />
            <Button
              disabled={locked}
              title="Remove"
              variant="tertiary"
              size="small"
              onPress={() => props.onChange(null)}
            />
          </View>
        </View>
      ) : (
        <View style={[styles.photoButtons, stacked && FIELD_LAYOUT.stack]}>
          <Button
            disabled={locked}
            title="Take photo"
            variant="tonal"
            leftIcon="camera"
            loading={isStamping}
            onPress={takePhoto}
            style={[styles.flex, stacked && FIELD_LAYOUT.stackedChild]}
          />
          <Button
            disabled={locked}
            title="Choose from gallery"
            variant="tonal"
            leftIcon="image"
            onPress={choosePhoto}
            style={[styles.flex, stacked && FIELD_LAYOUT.stackedChild]}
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
      marginBottom: SPACING.sm,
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
      borderRadius: RADIUS.tile,
    },
    photoActions: {
      gap: SPACING.sm,
    },
  });

export default LeaveAttachmentField;
