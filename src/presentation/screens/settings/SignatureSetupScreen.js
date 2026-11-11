import React, {useEffect, useMemo, useRef, useState} from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  ActivityIndicator,
  useColorScheme,
} from "react-native";
import SignatureCanvas from "react-native-signature-canvas";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {useNavigation} from "@react-navigation/native";
import Screen from "../../components/common/Screen";
import Button from "../../components/common/Button";
import Snackbar from "../../components/common/Snackbar";
import {useSnackbar} from "../../hooks/useSnackbar";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING, SHADOWS, RADIUS} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";
import {surface} from "../../theme/commonStyles";
import {diContainer} from "../../../di/container";
import {buildFileUrl} from "../../../shared/utils/fileUrl";
import {Logger} from "../../../infrastructure/logger/Logger";

// Tanda tangan Lead & TK (RANCANGAN-SISTEM §3.2), dipakai di timesheet.
//  - required: layar wajib "Complete Your Account" untuk akun buatan HR —
//    dirender MainNavigator sebelum Home, tanpa tombol kembali.
//  - selain itu: Settings › Signature (lihat tanda tangan saat ini & ganti).
const SignatureSetupScreen = ({required = false, onCompleted}) => {
  const theme = useAppTheme();
  const s = useMemo(() => styles(theme), [theme]);
  const colorScheme = useColorScheme();
  const navigation = useNavigation();
  const snackbar = useSnackbar();
  const signatureRef = useRef(null);

  const authRepository = useMemo(() => diContainer.get("AuthRepository"), []);
  const logoutUseCase = useMemo(() => diContainer.get("LogoutUseCase"), []);

  const [currentSignature, setCurrentSignature] = useState(null);
  const [isLoadingCurrent, setIsLoadingCurrent] = useState(!required);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (required) {
      return;
    }
    authRepository
      .getMyProfile()
      .then(user => setCurrentSignature(buildFileUrl(user?.signaturePath)))
      .catch(error => Logger.error("Failed to load signature:", error))
      .finally(() => setIsLoadingCurrent(false));
  }, [authRepository, required]);

  const handleSave = async signatureBase64 => {
    try {
      setIsSaving(true);
      await authRepository.updateMySignature(signatureBase64);
      if (required) {
        onCompleted?.();
        return;
      }
      snackbar.showSuccess("Signature saved");
      setTimeout(() => navigation.goBack(), 800);
    } catch (error) {
      snackbar.showError(error.message || "Failed to save signature");
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logoutUseCase.execute();
    } finally {
      navigation.reset({index: 0, routes: [{name: "Login"}]});
    }
  };

  return (
    <Screen style={s.container}>
      <StatusBar
        barStyle={colorScheme === "dark" ? "light-content" : "dark-content"}
        backgroundColor={theme.background}
      />

      {/* Header */}
      <View style={s.header}>
        {required ? (
          <View style={s.headerSpacer} />
        ) : (
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={s.backButton}>
            <Icon name="arrow-left" size={24} color={theme.text} />
          </TouchableOpacity>
        )}
        <Text style={s.headerTitle}>
          {required ? "Complete Your Account" : "Signature"}
        </Text>
        <View style={s.headerSpacer} />
      </View>

      <View style={s.content}>
        <Text style={s.infoText}>
          {required
            ? "Add your signature to continue. It will appear on your timesheet."
            : "Your signature appears on your timesheet. Draw a new one to replace it."}
        </Text>

        {!required && (
          <View style={s.currentCard}>
            <Text style={s.label}>Current signature</Text>
            {isLoadingCurrent ? (
              <ActivityIndicator color={theme.primaryBlue} />
            ) : currentSignature ? (
              <Image
                source={{uri: currentSignature}}
                style={s.currentImage}
                resizeMode="contain"
              />
            ) : (
              <Text style={s.emptyText}>No signature yet</Text>
            )}
          </View>
        )}

        <Text style={s.label}>
          {required ? "Your signature" : "New signature"}{" "}
          <Text style={s.required}>*</Text>
        </Text>
        <View style={s.canvasContainer}>
          <SignatureCanvas
            ref={signatureRef}
            onOK={handleSave}
            onEmpty={() =>
              snackbar.showError("Please draw your signature first")
            }
            descriptionText=""
            autoClear={false}
            backgroundColor="#ffffff"
            penColor="#000000"
            webStyle={signatureWebStyle}
            androidLayerType="software"
            androidHardwareAccelerationDisabled
          />
        </View>
        <TouchableOpacity
          style={s.clearButton}
          onPress={() => signatureRef.current?.clearSignature()}>
          <Icon name="eraser" size={18} color={theme.errorColor} />
          <Text style={s.clearText}>Clear</Text>
        </TouchableOpacity>

        <Button
          title="Save Signature"
          leftIcon="check"
          size="large"
          fullWidth
          loading={isSaving}
          disabled={isSaving}
          onPress={() => signatureRef.current?.readSignature()}
        />

        {required && (
          <Button
            title="Log Out"
            variant="tertiary"
            leftIcon="logout"
            fullWidth
            onPress={handleLogout}
            style={s.logoutButton}
          />
        )}
      </View>

      <Snackbar {...snackbar} />
    </Screen>
  );
};

// Sama dengan kanvas di RegisterScreen: kanvas memenuhi kotak, footer bawaan disembunyikan.
const signatureWebStyle = `
  .m-signature-pad { box-shadow: none; border: none; margin: 0; width: 100%; height: 100%; touch-action: none; }
  .m-signature-pad--body { border: none; width: 100%; height: 100%; touch-action: none; }
  .m-signature-pad--body canvas { touch-action: none; }
  .m-signature-pad--footer { display: none; }
  body, html { width: 100%; height: 100%; margin: 0; padding: 0; touch-action: none; overscroll-behavior: none; }
`;

const styles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    header: {
      ...surface.header(theme),
    },
    backButton: {
      ...surface.iconButton(),
    },
    headerTitle: {
      ...surface.headerTitle(theme),
    },
    headerSpacer: {
      width: 44,
    },
    content: {
      ...surface.content(),
      flex: 1,
      paddingHorizontal: SPACING.lg,
      paddingBottom: SPACING.lg,
    },
    infoText: {
      ...TYPOGRAPHY.body,
      color: theme.textSecondary,
      marginTop: SPACING.lg,
      marginBottom: SPACING.lg,
    },
    currentCard: {
      backgroundColor: theme.backgroundCard,
      borderRadius: RADIUS.lg,
      padding: SPACING.md,
      marginBottom: SPACING.lg,
      borderWidth: 1,
      borderColor: theme.separator,
      ...SHADOWS.sm,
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
    required: {
      color: theme.error,
      fontWeight: "bold",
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
      marginBottom: SPACING.md,
    },
    clearText: {
      ...TYPOGRAPHY.subheadline,
      color: theme.errorColor,
    },
    logoutButton: {
      marginTop: SPACING.sm,
    },
  });

export default SignatureSetupScreen;
