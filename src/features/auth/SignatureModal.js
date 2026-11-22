import React, {useMemo, useRef} from "react";
import {View, Text, StyleSheet, TouchableOpacity} from "react-native";
import SignatureScreen from "react-native-signature-canvas";
import AppModal from "../../presentation/components/common/AppModal";
import Screen from "../../presentation/components/common/Screen";
import Button from "../../presentation/components/common/Button";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS, SHADOWS} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";

// Gaya halaman kanvas.
const signatureWebStyle = `
  .m-signature-pad { box-shadow: none; border: none; margin: 0; width: 100%; height: 100%; touch-action: none; }
  .m-signature-pad--body { border: none; width: 100%; height: 100%; touch-action: none; }
  .m-signature-pad--body canvas { touch-action: none; }
  .m-signature-pad--footer { display: none; }
  body, html { width: 100%; height: 100%; margin: 0; padding: 0; touch-action: none; overscroll-behavior: none; }
`;

// Modal tanda tangan.
function SignatureModal(props) {
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const signatureRef = useRef(null);

  // Ukur ulang kanvas setelah animasi.
  function handleShow() {
    setTimeout(() => {
      if (signatureRef.current) {
        signatureRef.current.reinitialize();
      }
    }, 250);
  }

  // Minta kanvas mengirim gambarnya ke onDone.
  function handleSave() {
    if (signatureRef.current) {
      signatureRef.current.readSignature();
    }
  }

  // Kosongkan kanvas.
  function handleClear() {
    if (signatureRef.current) {
      signatureRef.current.clearSignature();
    }
  }

  return (
    <AppModal
      visible={props.visible}
      animationType="slide"
      hardwareAccelerated
      onShow={handleShow}
      onRequestClose={props.onClose}>
      <Screen style={styles.signModal}>
        <View style={styles.signModalHeader}>
          <TouchableOpacity
            onPress={props.onClose}
            style={styles.signModalButton}>
            <Text style={styles.signModalButtonText}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.signModalTitle}>Your signature</Text>
          <TouchableOpacity onPress={handleSave} style={styles.signModalButton}>
            <Text style={styles.signModalSaveText}>Done</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.signModalHint}>Sign inside the white box.</Text>

        {/* Kanvas tetap putih di mode gelap. */}
        <View style={styles.signatureCanvas}>
          <SignatureScreen
            ref={signatureRef}
            onOK={props.onDone}
            onEmpty={props.onClose}
            descriptionText=""
            clearText="Clear"
            confirmText="Done"
            autoClear={false}
            backgroundColor="#ffffff"
            penColor="#000000"
            webStyle={signatureWebStyle}
            androidLayerType="software"
            androidHardwareAccelerationDisabled
          />
        </View>

        <Button
          title="Clear"
          variant="tonal"
          leftIcon="eraser"
          onPress={handleClear}
          style={styles.signClearButton}
        />
      </Screen>
    </AppModal>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    signModal: {
      flex: 1,
      backgroundColor: theme.backgroundSecondary,
    },
    signModalHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: SPACING.md,
      minHeight: 56,
      backgroundColor: theme.white,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: theme.border,
    },
    signModalTitle: {
      ...TYPOGRAPHY.headline,
      color: theme.textMain,
    },
    signModalButton: {
      minWidth: 64,
      minHeight: 44,
      justifyContent: "center",
    },
    signModalButtonText: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textSecondary,
    },
    signModalSaveText: {
      ...TYPOGRAPHY.subheadline,
      fontWeight: "600",
      color: theme.primaryBlue,
      textAlign: "right",
    },
    signModalHint: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
      textAlign: "center",
      marginTop: SPACING.md,
    },
    signatureCanvas: {
      flex: 1,
      backgroundColor: "#ffffff",
      margin: SPACING.md,
      borderRadius: RADIUS.md,
      overflow: "hidden",
      borderWidth: 1,
      borderColor: theme.border,
      ...SHADOWS.sm,
    },
    signClearButton: {
      marginHorizontal: SPACING.md,
      marginBottom: SPACING.lg,
    },
  });

export default SignatureModal;
