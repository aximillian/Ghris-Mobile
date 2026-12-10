import SkeletonCards from "../../presentation/components/common/SkeletonCards";
import React, {useEffect, useMemo, useRef, useState} from "react";
import {View, Text, Image, StyleSheet} from "react-native";
import {useNavigation} from "@react-navigation/native";
import Screen from "../../presentation/components/common/Screen";
import SignaturePad from "../../presentation/components/common/SignaturePad";
import ScreenHeader from "../../presentation/components/common/ScreenHeader";
import Button from "../../presentation/components/common/Button";
import ConfirmModal from "../../presentation/components/common/ConfirmModal";
import Snackbar from "../../presentation/components/common/Snackbar";
import {useDialog} from "../../presentation/hooks/useDialog";
import {useSnackbar} from "../../presentation/hooks/useSnackbar";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS, SCREEN_MARGIN} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";
import {Logger} from "../../infrastructure/logger/Logger";
import {buildFileUrl} from "../../shared/utils/fileUrl";
import {getMyProfile, saveMySignature} from "./settingsApi";

// Mode pengingat atau ganti tanda tangan.
function SignatureSetupScreen(props) {
  const reminder = Boolean(props.reminder);
  const onCompleted = props.onCompleted;
  const onLater = props.onLater;
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();
  const {dialogProps, show} = useDialog();
  const snackbar = useSnackbar();
  const signatureRef = useRef(null);

  const [currentSignature, setCurrentSignature] = useState(null);
  const [isLoadingCurrent, setIsLoadingCurrent] = useState(!reminder);
  const [isSaving, setIsSaving] = useState(false);

  // Dari Settings: tampilkan tanda tangan yang sekarang dipakai.
  useEffect(() => {
    if (reminder) {
      return;
    }
    async function loadCurrent() {
      try {
        const user = await getMyProfile();
        setCurrentSignature(buildFileUrl(user.signaturePath));
      } catch (error) {
        Logger.error("Failed to load signature:", error);
      } finally {
        setIsLoadingCurrent(false);
      }
    }
    loadCurrent();
  }, [reminder]);

  // Simpan tanda tangan ke Service.
  async function save(signatureBase64) {
    setIsSaving(true);
    try {
      const message = await saveMySignature(signatureBase64);
      if (reminder) {
        if (onCompleted) {
          onCompleted();
        }
        return;
      }
      snackbar.showSuccess(message);
      setTimeout(() => navigation.goBack(), 800);
    } catch (error) {
      show({
        type: "info",
        variant: "error",
        title: "Couldn't save your signature",
        message: error.message,
      });
    } finally {
      setIsSaving(false);
    }
  }

  // Simpan tanda tangan baru.
  function handleSignatureReady(signatureBase64) {
    if (!reminder && currentSignature) {
      show({
        type: "confirm",
        title: "Replace your signature?",
        message:
          "Your new signature will be used on your timesheet from now on.",
        confirmText: "Replace",
        onConfirm: () => save(signatureBase64),
      });
      return;
    }
    save(signatureBase64);
  }

  // Minta kanvas mengirim gambarnya ke handleSignatureReady.
  function handleSavePress() {
    if (signatureRef.current) {
      signatureRef.current.readSignature();
    }
  }

  // Later langsung ke Home.
  function handleLater() {
    if (onLater) {
      onLater();
    }
  }

  let title = "Signature";
  let intro =
    "Your signature appears on your timesheet. Draw a new one to replace it.";
  let canvasLabel = "New signature";
  let saveTitle = "Save signature";
  if (reminder) {
    title = "Complete your profile";
    intro = "It goes on your timesheet.";
    canvasLabel = "Your signature";
    saveTitle = "Save";
  }

  let currentContent = <Text style={styles.emptyText}>No signature yet</Text>;
  if (isLoadingCurrent) {
    currentContent = <SkeletonCards count={1} lines={3} />;
  } else if (currentSignature) {
    currentContent = (
      <Image
        source={{uri: currentSignature}}
        style={styles.currentImage}
        resizeMode="contain"
      />
    );
  }

  return (
    <Screen style={styles.container}>
      <ScreenHeader
        title={title}
        onBack={reminder ? null : () => navigation.goBack()}
      />

      <View style={styles.content}>
        <Text style={styles.infoText}>{intro}</Text>

        {reminder ? null : (
          <View style={styles.currentCard}>
            <Text style={styles.label}>Current signature</Text>
            {currentContent}
          </View>
        )}

        <Text style={styles.label}>{canvasLabel}</Text>
        <SignaturePad
          canvasRef={signatureRef}
          onOK={handleSignatureReady}
          onEmpty={() => snackbar.showError("Draw your signature first.")}
          style={styles.canvasContainer}
        />

        <Button
          title={saveTitle}
          size="large"
          fullWidth
          loading={isSaving}
          onPress={handleSavePress}
        />

        {reminder ? (
          <Button
            title="Later"
            variant="tertiary"
            fullWidth
            disabled={isSaving}
            onPress={handleLater}
            style={styles.laterButton}
          />
        ) : null}
      </View>

      <ConfirmModal {...dialogProps} />
      <Snackbar {...snackbar} />
    </Screen>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.canvas,
    },
    content: {
      ...surface.content(),
      flex: 1,
      paddingHorizontal: SCREEN_MARGIN,
      paddingBottom: SPACING.md,
    },
    infoText: {
      ...TYPOGRAPHY.body,
      color: theme.textSecondary,
      marginVertical: SPACING.md,
    },
    currentCard: {
      ...surface.card(theme),
      padding: SPACING.md,
      marginBottom: SPACING.md,
    },
    currentImage: {
      width: "100%",
      height: 90,
      backgroundColor: "#ffffff",
      borderRadius: RADIUS.control,
    },
    emptyText: {
      ...TYPOGRAPHY.body,
      color: theme.textMuted,
    },
    label: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textBody,
      marginBottom: SPACING.sm,
    },
    canvasContainer: {
      flex: 1,
      minHeight: 200,
      maxHeight: 320,
      marginBottom: SPACING.md,
    },
    laterButton: {
      marginTop: SPACING.sm,
    },
  });

export default SignatureSetupScreen;
