import React, {useEffect, useState} from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import AppModal from "./AppModal";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING, RADIUS, SHADOWS} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";
import {
  REJECTION_REASONS,
  buildApprovalNotes,
} from "../../../shared/constants/ApprovalConstants";

// Cari alasan penolakan.
function findReason(reasonKey) {
  for (const reason of REJECTION_REASONS) {
    if (reason.key === reasonKey) {
      return reason;
    }
  }
  return null;
}

// Modal alasan keputusan.
function ApprovalNotesModal(props) {
  const {title, message, onSubmit, onCancel} = props;
  const visible = props.visible === true;
  let action = "approve";
  if (props.action) {
    action = props.action;
  }
  const theme = useAppTheme();
  const styles = createStyles(theme);

  const [reasonKey, setReasonKey] = useState(null);
  const [note, setNote] = useState("");

  // Kosongkan isian tiap dibuka.
  useEffect(() => {
    if (visible) {
      setReasonKey(null);
      setNote("");
    }
  }, [visible]);

  const isReject = action === "reject";
  const isCancel = action === "cancel";
  const isDanger = isReject || isCancel;
  const reason = findReason(reasonKey);
  const hasNote = note.trim().length > 0;

  // Cek alasan wajib.
  let canSubmit = true;
  if (isReject) {
    canSubmit = reason !== null && (!reason.requiresNote || hasNote);
  }
  if (isCancel) {
    canSubmit = hasNote;
  }
  const isNoteRequired = isReject && reason !== null && reason.requiresNote;

  let submitLabel = "Approve";
  let notesLabel = "Notes";
  let placeholder = "Add a note for the Talent";
  if (isReject) {
    submitLabel = "Reject";
    notesLabel = "Additional notes";
    placeholder = "Tell the Talent why";
  }
  if (isCancel) {
    submitLabel = "Cancel leave";
    placeholder = "Why are you cancelling this leave?";
  }

  let iconName = "help-circle-outline";
  let iconColor = theme.primaryBlue;
  let iconBackground = theme.primaryBlueLight;
  if (isDanger) {
    iconName = "alert-outline";
    iconColor = theme.error;
    iconBackground = theme.errorLight;
  }

  // Kirim catatan. Reject menggabungkan alasan dengan catatan.
  function handleSubmit() {
    if (!canSubmit || !onSubmit) {
      return;
    }
    if (isCancel) {
      onSubmit(note.trim());
      return;
    }
    let selectedReason = null;
    if (isReject) {
      selectedReason = reason;
    }
    onSubmit(buildApprovalNotes(selectedReason, note));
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

              {/* Pilihan alasan penolakan */}
              {isReject && (
                <>
                  <Text style={styles.label}>
                    Reason <Text style={styles.required}>*</Text>
                  </Text>
                  <View style={styles.chipWrap}>
                    {REJECTION_REASONS.map(item => {
                      const isSelected = item.key === reasonKey;
                      return (
                        <TouchableOpacity
                          key={item.key}
                          style={[
                            styles.chip,
                            isSelected && styles.chipSelected,
                          ]}
                          activeOpacity={0.7}
                          onPress={() => setReasonKey(item.key)}>
                          <Text
                            style={[
                              styles.chipText,
                              isSelected && styles.chipTextSelected,
                            ]}>
                            {item.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </>
              )}

              {isCancel ? (
                <Text style={styles.label}>
                  Reason <Text style={styles.required}>*</Text>
                </Text>
              ) : (
                <Text style={styles.label}>
                  {notesLabel}
                  {isNoteRequired ? (
                    <Text style={styles.required}> *</Text>
                  ) : (
                    <Text style={styles.optional}> (optional)</Text>
                  )}
                </Text>
              )}
              <TextInput
                style={styles.textArea}
                placeholder={placeholder}
                placeholderTextColor={theme.textMuted}
                value={note}
                onChangeText={setNote}
                multiline
                numberOfLines={3}
                maxLength={500}
                textAlignVertical="top"
              />
            </ScrollView>

            <View style={styles.btnRow}>
              <TouchableOpacity
                style={[styles.btn, styles.btnRowItem, styles.btnCancel]}
                activeOpacity={0.7}
                onPress={onCancel}>
                <Text style={[styles.btnText, styles.btnCancelText]}>
                  {isCancel ? "Back" : "Cancel"}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.btn,
                  styles.btnRowItem,
                  isDanger ? styles.btnReject : styles.btnApprove,
                  !canSubmit && styles.btnDisabled,
                ]}
                activeOpacity={0.8}
                disabled={!canSubmit}
                onPress={handleSubmit}>
                <Text style={styles.btnText}>{submitLabel}</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </AppModal>
  );
}

const createStyles = theme =>
  StyleSheet.create({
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
      borderRadius: RADIUS.xl,
      paddingHorizontal: SPACING.lg,
      paddingTop: SPACING.lg,
      paddingBottom: SPACING.mlg,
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
      fontSize: TYPOGRAPHY.fontSize.sm,
      lineHeight: 20,
      color: theme.textSecondary,
      textAlign: "center",
      marginTop: SPACING.xs,
    },
    divider: {
      width: "100%",
      height: SPACING.mlg,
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
    chipWrap: {
      flexDirection: "row",
      flexWrap: "wrap",
      alignSelf: "stretch",
      gap: SPACING.xs,
      marginBottom: SPACING.md,
    },
    chip: {
      minHeight: 36,
      justifyContent: "center",
      paddingHorizontal: SPACING.smd,
      borderRadius: RADIUS.full,
      borderWidth: 1,
      borderColor: theme.separator,
      backgroundColor: theme.backgroundSecondary,
    },
    chipSelected: {
      borderColor: theme.errorBorder,
      backgroundColor: theme.statusRejectedBg,
    },
    chipText: {
      ...TYPOGRAPHY.footnote,
      color: theme.textBody,
    },
    chipTextSelected: {
      color: theme.statusRejectedText,
      fontWeight: "600",
    },
    textArea: {
      alignSelf: "stretch",
      backgroundColor: theme.white,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: RADIUS.md,
      padding: SPACING.smd,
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
      minHeight: 48,
      borderRadius: RADIUS.md,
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
      ...TYPOGRAPHY.headline,
      fontSize: TYPOGRAPHY.fontSize.md,
      color: theme.onPrimary,
    },
  });

export default ApprovalNotesModal;
