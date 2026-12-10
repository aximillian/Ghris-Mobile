import React, {useMemo, useRef} from "react";
import {View, Text, StyleSheet, TouchableOpacity} from "react-native";
import AppModal from "../../presentation/components/common/AppModal";
import Screen from "../../presentation/components/common/Screen";
import SignaturePad from "../../presentation/components/common/SignaturePad";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, SHADOWS} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";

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
        <SignaturePad
          canvasRef={signatureRef}
          onOK={props.onDone}
          onEmpty={props.onClose}
          style={styles.signatureCanvas}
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
      margin: SPACING.md,
      marginBottom: SPACING.lg,
      ...SHADOWS.sm,
    },
  });

export default SignatureModal;
