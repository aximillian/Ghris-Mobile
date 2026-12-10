import Input from "./Input";
import Button from "./Button";
import FieldHint from "./FieldHint";
import {useResponsive} from "../../theme/responsive";
import {shouldStackFields, FIELD_LAYOUT} from "../../theme/fieldStyles";
import React, {useEffect, useState} from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import AppModal from "./AppModal";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING, RADIUS, SHADOWS, CONTROL} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";

// Modal alasan keputusan.
function ApprovalNotesModal(props) {
  const {title, message, onSubmit, onCancel} = props;
  const visible = props.visible === true;
  let action = "approve";
  if (props.action) {
    action = props.action;
  }
  const theme = useAppTheme();
  const stacked = shouldStackFields(useResponsive());
  const styles = createStyles(theme);

  const [note, setNote] = useState("");

  // Kosongkan isian tiap dibuka.
  useEffect(() => {
    if (visible) {
      setNote("");
    }
  }, [visible]);

  const isReject = action === "reject";
  const isCancel = action === "cancel";
  const isDanger = isReject || isCancel;
  const hasNote = note.trim().length > 0;

  // Alasan tolak wajib, alasan batal boleh kosong.
  let canSubmit = true;
  if (isReject) {
    canSubmit = hasNote;
  }

  let submitLabel = "Approve";
  let notesLabel = "Notes";
  let placeholder = "Add a note for the Talent";
  if (isReject) {
    submitLabel = "Reject";
    notesLabel = "Reason";
    placeholder = "Tell the Talent why";
  }
  if (isCancel) {
    submitLabel = "Yes, cancel";
    notesLabel = "Reason";
    placeholder = "Add a reason if you like";
  }
  if (props.submitLabel) {
    submitLabel = props.submitLabel;
  }

  let iconName = "help-circle-outline";
  let iconColor = theme.primaryBlue;
  let iconBackground = theme.primaryBlueLight;
  if (isDanger) {
    iconName = "alert-outline";
    iconColor = theme.error;
    iconBackground = theme.errorLight;
  }

  // Kirim catatan yang sudah dirapikan.
  function handleSubmit() {
    if (!canSubmit || !onSubmit) {
      return;
    }
    onSubmit(note.trim());
  }

  return (
    <AppModal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onCancel}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <Pressable style={styles.overlay} onPress={onCancel}>
          <Pressable style={styles.card}>
            <ScrollView
              style={styles.scroll}
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled">
              <View
                style={[styles.iconCircle, {backgroundColor: iconBackground}]}>
                <Icon name={iconName} size={28} color={iconColor} />
              </View>

              {title ? <Text style={styles.title}>{title}</Text> : null}
              {message ? <Text style={styles.message}>{message}</Text> : null}

              <View style={styles.divider} />

              <Input
                label={notesLabel}
                required={isReject}
                optional={!isReject}
                placeholder={placeholder}
                value={note}
                onChangeText={setNote}
                multiline
                numberOfLines={3}
                maxLength={500}
                containerStyle={styles.notesField}
              />
            </ScrollView>

            <FieldHint
              disabled={!canSubmit}
              disabledReason="Enter a reason before rejecting this request."
            />
            <View style={[styles.btnRow, stacked && FIELD_LAYOUT.stackReverse]}>
              <Button
                title={isCancel ? "Back" : "Cancel"}
                variant="tertiary"
                onPress={onCancel}
                style={!stacked && styles.btnRowItem}
              />
              <Button
                title={submitLabel}
                variant={isDanger ? "danger" : "success"}
                onPress={handleSubmit}
                disabled={!canSubmit}
                style={!stacked && styles.btnRowItem}
              />
            </View>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </AppModal>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    notesField: {width: "100%"},
    flex: {
      flex: 1,
    },
    overlay: {
      flex: 1,
      backgroundColor: theme.overlay,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: SPACING.lg,
    },
    card: {
      width: "100%",
      maxWidth: 400,
      maxHeight: "85%",
      backgroundColor: theme.backgroundCard,
      borderRadius: RADIUS.dialog,
      paddingHorizontal: SPACING.lg,
      paddingTop: SPACING.lg,
      paddingBottom: SPACING.lg,
      ...SHADOWS.xl,
    },
    scroll: {
      flexGrow: 0,
    },
    scrollContent: {
      alignItems: "center",
    },
    iconCircle: {
      width: 56,
      height: 56,
      borderRadius: RADIUS.full,
      justifyContent: "center",
      alignItems: "center",
    },
    title: {
      ...TYPOGRAPHY.headline,
      color: theme.textMain,
      textAlign: "center",
      marginTop: SPACING.md,
    },
    message: {
      ...TYPOGRAPHY.footnote,
      lineHeight: 20,
      color: theme.textSecondary,
      textAlign: "center",
      marginTop: SPACING.sm,
    },
    divider: {
      width: "100%",
      height: SPACING.lg,
    },
    label: {
      ...TYPOGRAPHY.subheadline,
      alignSelf: "stretch",
      color: theme.textMain,
      fontWeight: "600",
      marginBottom: SPACING.sm,
    },
    required: {
      color: theme.error,
    },
    optional: {
      color: theme.textSecondary,
      fontWeight: "400",
    },
    textArea: {
      alignSelf: "stretch",
      backgroundColor: theme.white,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: RADIUS.control,
      padding: SPACING.md,
      fontSize: TYPOGRAPHY.callout.fontSize,
      color: theme.textMain,
      minHeight: 80,
    },
    btnRow: {
      flexDirection: "row",
      gap: SPACING.sm,
      width: "100%",
      marginTop: SPACING.md,
    },
    btn: {
      minHeight: CONTROL.field,
      borderRadius: RADIUS.control,
      alignItems: "center",
      justifyContent: "center",
    },
    btnRowItem: {
      flex: 1,
    },
    btnCancel: {
      backgroundColor: theme.backgroundSecondary,
    },
    btnCancelText: {
      color: theme.primaryBlue,
    },
    btnApprove: {
      backgroundColor: theme.success,
    },
    btnReject: {
      backgroundColor: theme.error,
    },
    btnDisabled: {
      opacity: 0.5,
    },
    btnText: {
      ...TYPOGRAPHY.callout,
      color: theme.onPrimary,
    },
  });

export default ApprovalNotesModal;
