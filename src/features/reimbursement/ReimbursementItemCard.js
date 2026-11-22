import React, {useMemo} from "react";
import {View, Text, StyleSheet, TouchableOpacity, Image} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {launchCamera, launchImageLibrary} from "react-native-image-picker";
import Button from "../../presentation/components/common/Button";
import Input from "../../presentation/components/common/Input";
import {useCameraPermission} from "../../presentation/hooks/useCameraPermission";
import {usePhotoStamp} from "../../presentation/hooks/usePhotoStamp";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";
import {formatAmountInput} from "./reimbursementFormat";

// Kartu satu item reimbursement.
function ReimbursementItemCard(props) {
  const item = props.item;
  const index = props.index;
  const show = props.show;
  const isSending = props.isSending;
  const stampingKey = props.stampingKey;
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const ensureCamera = useCameraPermission(show);
  const stampPhoto = usePhotoStamp();

  // Ambil foto nota lalu beri stempel.
  async function takePhoto() {
    const allowed = await ensureCamera("take a photo of your receipt");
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
    props.onStampingChange(item.key);
    try {
      const stamped = await stampPhoto(result.assets[0]);
      props.onPhoto(item.key, stamped);
    } catch (error) {
      show({
        type: "info",
        variant: "error",
        title: "Couldn't use this photo",
        message: error.message,
      });
    } finally {
      props.onStampingChange(null);
    }
  }

  // Ambil foto nota dari galeri.
  function choosePhoto() {
    launchImageLibrary(
      {mediaType: "photo", quality: 0.8, selectionLimit: 1},
      response => {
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
          props.onPhoto(item.key, response.assets[0]);
        }
      },
    );
  }

  // Nominal dirapikan dengan titik ribuan saat diketik.
  function handleAmountChange(text) {
    props.onChange(item.key, "amount", formatAmountInput(text));
  }

  // Kolom foto nota.
  function renderPhoto() {
    let uri = null;
    if (item.photo) {
      uri = item.photo.uri;
    } else if (item.existingUrl) {
      uri = item.existingUrl;
    }
    if (uri) {
      return (
        <View style={styles.photoRow}>
          <Image source={{uri: uri}} style={styles.photo} />
          <View style={styles.photoActions}>
            <Button
              title="Change"
              variant="tonal"
              size="small"
              disabled={isSending}
              onPress={choosePhoto}
            />
            <Button
              title="Retake"
              variant="tertiary"
              size="small"
              disabled={isSending || stampingKey !== null}
              loading={stampingKey === item.key}
              onPress={takePhoto}
            />
          </View>
        </View>
      );
    }
    return (
      <View>
        <View style={styles.photoButtons}>
          <Button
            title="Take photo"
            variant="tonal"
            leftIcon="camera"
            disabled={isSending || stampingKey !== null}
            loading={stampingKey === item.key}
            onPress={takePhoto}
            style={styles.flex}
          />
          <Button
            title="Gallery"
            variant="tonal"
            leftIcon="image"
            disabled={isSending}
            onPress={choosePhoto}
            style={styles.flex}
          />
        </View>
        {props.isMissingPhoto && (
          <Text style={styles.errorText}>Add a receipt photo</Text>
        )}
      </View>
    );
  }

  let typeStyle = styles.placeholder;
  let typeText = "Choose a type";
  if (item.typeName) {
    typeStyle = styles.selectorText;
    typeText = item.typeName;
  }

  return (
    <View style={styles.itemCard}>
      <View style={styles.itemHeader}>
        <Text style={styles.itemTitle}>Item {index + 1}</Text>
        {props.canRemove && (
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => props.onRemove(item)}
            disabled={isSending}
            accessibilityLabel={`Remove item ${index + 1}`}>
            <Icon name="trash-can-outline" size={22} color={theme.errorColor} />
          </TouchableOpacity>
        )}
      </View>

      <Text style={styles.label}>Type</Text>
      <TouchableOpacity
        style={styles.selector}
        onPress={() => props.onPickType(item.key)}
        disabled={isSending}>
        <Text style={typeStyle}>{typeText}</Text>
        <Icon name="chevron-down" size={20} color={theme.textSecondary} />
      </TouchableOpacity>

      <Input
        label="Amount"
        placeholder="0"
        value={item.amount}
        onChangeText={handleAmountChange}
        keyboardType="number-pad"
        editable={!isSending}
      />
      <Input
        label="Note"
        placeholder="What was it for?"
        value={item.note}
        onChangeText={text => props.onChange(item.key, "note", text)}
        editable={!isSending}
      />

      <Text style={styles.label}>Receipt photo</Text>
      {renderPhoto()}
    </View>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    flex: {
      flex: 1,
    },
    iconButton: {
      ...surface.iconButton(),
    },
    itemCard: {
      ...surface.card(theme),
      padding: SPACING.md,
    },
    itemHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: SPACING.xs,
    },
    itemTitle: {
      ...TYPOGRAPHY.headline,
      color: theme.textMain,
    },
    label: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textBody,
      marginBottom: SPACING.xs,
    },
    selector: {
      minHeight: 48,
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      backgroundColor: theme.white,
      borderRadius: RADIUS.md,
      borderWidth: 1,
      borderColor: theme.border,
      paddingHorizontal: SPACING.md,
      marginBottom: SPACING.md,
    },
    selectorText: {
      ...TYPOGRAPHY.body,
      color: theme.text,
    },
    placeholder: {
      ...TYPOGRAPHY.body,
      color: theme.textMuted,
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
    errorText: {
      ...TYPOGRAPHY.footnote,
      color: theme.errorColor,
      marginTop: SPACING.xs,
    },
  });

export default ReimbursementItemCard;
