import React, {useMemo} from "react";
import {View, Text, StyleSheet, TouchableOpacity, Image} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {launchCamera} from "react-native-image-picker";
import Button from "../../presentation/components/common/Button";
import FieldLabel from "../../presentation/components/common/FieldLabel";
import {useCameraPermission} from "../../presentation/hooks/useCameraPermission";
import {usePhotoStamp} from "../../presentation/hooks/usePhotoStamp";
import CircularLoading from "../../presentation/components/common/CircularLoading";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";

// Kolom foto laporan kerja.
function AttendancePhotoField(props) {
  const error = props.error;
  const show = props.show;
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const ensureCamera = useCameraPermission(show);
  const stampPhoto = usePhotoStamp();

  // Ambil foto lalu beri stempel.
  async function takePhoto() {
    const allowed = await ensureCamera("take a photo of your work");
    if (!allowed) {
      return;
    }
    const result = await launchCamera({
      mediaType: "photo",
      cameraType: "back",
      quality: 0.7,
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
    props.onStampingChange(true);
    try {
      const stamped = await stampPhoto(result.assets[0]);
      props.onPhoto(stamped);
    } catch (err) {
      props.onPhotoError(err.message);
    } finally {
      props.onStampingChange(false);
    }
  }

  return (
    <View ref={props.fieldRef} collapsable={false} style={styles.field}>
      <FieldLabel label="Photo" required />
      {props.photoUri ? (
        <View>
          <Image
            source={{uri: props.photoUri}}
            style={styles.photo}
            resizeMode="cover"
          />
          <Button
            title="Retake"
            variant="tonal"
            leftIcon="camera"
            loading={props.isStamping}
            disabled={props.isSending}
            onPress={takePhoto}
            style={styles.retake}
          />
        </View>
      ) : (
        <TouchableOpacity
          style={[styles.photoBox, error && styles.photoBoxError]}
          onPress={takePhoto}
          disabled={props.isSending || props.isStamping}>
          {props.isStamping ? (
            <CircularLoading label="Adding the time stamp" />
          ) : (
            <>
              <Icon name="camera-outline" size={32} color={theme.primaryBlue} />
              <Text style={styles.photoBoxText}>Add a photo of your work</Text>
            </>
          )}
        </TouchableOpacity>
      )}
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    field: {
      marginBottom: SPACING.md,
    },
    label: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textBody,
      marginBottom: SPACING.sm,
    },
    errorText: {
      ...TYPOGRAPHY.footnote,
      color: theme.errorColor,
      marginTop: SPACING.sm,
    },
    photoBox: {
      minHeight: 140,
      justifyContent: "center",
      alignItems: "center",
      gap: SPACING.sm,
      borderRadius: RADIUS.tile,
      borderWidth: 1.5,
      borderStyle: "dashed",
      borderColor: theme.borderStrong,
      backgroundColor: theme.white,
    },
    photoBoxError: {
      borderColor: theme.errorColor,
    },
    photoBoxText: {
      ...TYPOGRAPHY.subheadline,
      color: theme.primaryBlue,
    },
    photo: {
      width: "100%",
      height: 220,
      borderRadius: RADIUS.tile,
    },
    retake: {
      marginTop: SPACING.sm,
    },
  });

export default AttendancePhotoField;
