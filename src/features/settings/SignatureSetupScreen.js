// Tanda tangan Lead dan Talent untuk timesheet. Dua mode:
// reminder = layar "Complete your profile" saat akun belum punya tanda tangan, dengan Save dan Later (POC-22).
// selain itu = Settings > Signature, untuk melihat dan mengganti tanda tangan.
import React, {useEffect, useMemo, useRef, useState} from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import SignatureCanvas from "react-native-signature-canvas";
import {useNavigation} from "@react-navigation/native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import Screen from "../../presentation/components/common/Screen";
import Button from "../../presentation/components/common/Button";
import ConfirmModal from "../../presentation/components/common/ConfirmModal";
import Snackbar from "../../presentation/components/common/Snackbar";
import {useDialog} from "../../presentation/hooks/useDialog";
import {useSnackbar} from "../../presentation/hooks/useSnackbar";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";
import {Logger} from "../../infrastructure/logger/Logger";
import {buildFileUrl} from "../../shared/utils/fileUrl";
import {getMyProfile, saveMySignature} from "./settingsApi";

// Kanvas memenuhi kotak dan tombol bawaan disembunyikan, sama dengan kanvas di Register.
const signatureWebStyle = `
  .m-signature-pad { box-shadow: none; border: none; margin: 0; width: 100%; height: 100%; touch-action: none; }
  .m-signature-pad--body { border: none; width: 100%; height: 100%; touch-action: none; }
  .m-signature-pad--body canvas { touch-action: none; }
  .m-signature-pad--footer { display: none; }
  body, html { width: 100%; height: 100%; margin: 0; padding: 0; touch-action: none; overscroll-behavior: none; }
`;

const SignatureSetupScreen = ({reminder = false, onCompleted, onLater}) => {
  const theme = useAppTheme();
  const s = useMemo(() => createStyles(theme), [theme]);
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

  // Kanvas mengirim gambar setelah tombol Save ditekan. Tanda tangan lama diganti setelah dikonfirmasi.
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

  function handleSavePress() {
    if (signatureRef.current) {
      signatureRef.current.readSignature();
    }
  }

  function handleClearPress() {
    if (signatureRef.current) {
      signatureRef.current.clearSignature();
    }
  }

  // Later: langsung ke Home. Layar ini muncul lagi saat app dibuka berikutnya.
  function handleLater() {
    if (onLater) {
      onLater();
    }
  }

  let barStyle = "dark-content";
  if (theme.isDark) {
    barStyle = "light-content";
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

  let currentContent = <Text style={s.emptyText}>No signature yet</Text>;
  if (isLoadingCurrent) {
    currentContent = <ActivityIndicator color={theme.primaryBlue} />;
  } else if (currentSignature) {
    currentContent = (
      <Image
        source={{uri: currentSignature}}
        style={s.currentImage}
        resizeMode="contain"
      />
    );
  }

  return (
    <Screen style={s.container}>
      <StatusBar barStyle={barStyle} backgroundColor={theme.white} />

      <View style={s.header}>
        {reminder ? (
          <View style={s.iconButton} />
        ) : (
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={s.iconButton}
            accessibilityLabel="Back">
            <Icon name="arrow-left" size={24} color={theme.textMain} />
          </TouchableOpacity>
        )}
        <Text style={s.headerTitle}>{title}</Text>
        <View style={s.iconButton} />
      </View>

      <View style={s.content}>
        <Text style={s.infoText}>{intro}</Text>

        {reminder ? null : (
          <View style={s.currentCard}>
            <Text style={s.label}>Current signature</Text>
            {currentContent}
          </View>
        )}

        <Text style={s.label}>{canvasLabel}</Text>
        <View style={s.canvasContainer}>
          <SignatureCanvas
            ref={signatureRef}
            onOK={handleSignatureReady}
            onEmpty={() => snackbar.showError("Draw your signature first.")}
            descriptionText=""
            autoClear={false}
            backgroundColor="#ffffff"
            penColor="#000000"
            webStyle={signatureWebStyle}
            androidLayerType="software"
            androidHardwareAccelerationDisabled
          />
        </View>
        <TouchableOpacity style={s.clearButton} onPress={handleClearPress}>
          <Icon name="eraser" size={18} color={theme.errorColor} />
          <Text style={s.clearText}>Clear</Text>
        </TouchableOpacity>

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
            style={s.laterButton}
          />
        ) : null}
      </View>

      <ConfirmModal {...dialogProps} />
      <Snackbar {...snackbar} />
    </Screen>
  );
};

const createStyles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    header: {
      ...surface.header(theme),
    },
    iconButton: {
      ...surface.iconButton(),
    },
    headerTitle: {
      ...surface.headerTitle(theme),
    },
    content: {
      ...surface.content(),
      flex: 1,
      paddingHorizontal: SPACING.md,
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
      borderRadius: RADIUS.md,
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
      borderRadius: RADIUS.lg,
      borderWidth: 1,
      borderColor: theme.separator,
      overflow: "hidden",
      backgroundColor: "#ffffff",
    },
    clearButton: {
      flexDirection: "row",
      alignItems: "center",
      alignSelf: "flex-end",
      gap: SPACING.xs,
      paddingVertical: SPACING.sm,
      marginBottom: SPACING.sm,
    },
    clearText: {
      ...TYPOGRAPHY.subheadline,
      color: theme.errorColor,
    },
    laterButton: {
      marginTop: SPACING.sm,
    },
  });

export default SignatureSetupScreen;
