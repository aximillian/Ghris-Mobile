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

/**
 * ApprovalNotesModal — dialog konfirmasi approve/reject oleh Lead, dengan
 * alasan. Tampilan kartu mengikuti ConfirmModal.
 *
 * Reject: wajib pilih alasan baku (REJECTION_REASONS); 'Other' wajib catatan.
 * Approve: hanya catatan opsional.
 * Cancel: Talent membatalkan cutinya sendiri; alasan bebas, wajib diisi.
 *
 * Props:
 *   visible   boolean
 *   action    'approve' | 'reject' | 'cancel'
 *   title     string
 *   message   string
 *   onSubmit  fn(notes: string)
 *   onCancel  fn
 */
const ApprovalNotesModal = ({
  visible = false,
  action = "approve",
  title,
  message,
  onSubmit,
  onCancel,
}) => {
  const theme = useAppTheme();
  const s = styles(theme);

  const [reasonKey, setReasonKey] = useState(null);
  const [note, setNote] = useState("");

  // Reset tiap kali dialog dibuka supaya alasan item sebelumnya tidak terbawa.
  useEffect(() => {
    if (visible) {
      setReasonKey(null);
      setNote("");
    }
  }, [visible]);

  const isReject = action === "reject";
  const isCancel = action === "cancel";
  const isDanger = isReject || isCancel;
  const reason = REJECTION_REASONS.find(r => r.key === reasonKey) || null;
  let canSubmit =
    !isReject || (reason && (!reason.requiresNote || note.trim().length > 0));
  if (isCancel) {
    canSubmit = note.trim().length > 0;
  }

  let submitLabel = "Approve";
  if (isReject) {
    submitLabel = "Reject";
  }
  if (isCancel) {
    submitLabel = "Cancel leave";
  }

  const handleSubmit = () => {
    if (!canSubmit) {
      return;
    }
    if (isCancel) {
      onSubmit && onSubmit(note.trim());
      return;
    }
    onSubmit && onSubmit(buildApprovalNotes(isReject ? reason : null, note));
  };

  return (
    <AppModal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onCancel}>
      <KeyboardAvoidingView
        style={s.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <Pressable style={s.overlay} onPress={onCancel}>
          <Pressable style={s.card}>
            <ScrollView
              style={s.scroll}
              contentContainerStyle={s.scrollContent}
              keyboardShouldPersistTaps="handled">
              <View
                style={[
                  s.iconCircle,
                  {
                    backgroundColor: isDanger
                      ? theme.errorLight
                      : theme.primaryBlueLight,
                  },
                ]}>
                <Icon
                  name={isDanger ? "alert-outline" : "help-circle-outline"}
                  size={28}
                  color={isDanger ? theme.error : theme.primaryBlue}
                />
              </View>

              {title ? <Text style={s.title}>{title}</Text> : null}
              {message ? <Text style={s.message}>{message}</Text> : null}

              <View style={s.divider} />

              {isReject && (
                <>
                  <Text style={s.label}>
                    Reason <Text style={s.required}>*</Text>
                  </Text>
                  <View style={s.chipWrap}>
                    {REJECTION_REASONS.map(r => {
                      const selected = r.key === reasonKey;
                      return (
                        <TouchableOpacity
                          key={r.key}
                          style={[s.chip, selected && s.chipSelected]}
                          activeOpacity={0.7}
                          onPress={() => setReasonKey(r.key)}>
                          <Text
                            style={[
                              s.chipText,
                              selected && s.chipTextSelected,
                            ]}>
                            {r.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </>
              )}

              {isCancel ? (
                <Text style={s.label}>
                  Reason <Text style={s.required}>*</Text>
                </Text>
              ) : (
                <Text style={s.label}>
                  {isReject ? "Additional notes" : "Notes"}
                  {isReject && reason?.requiresNote ? (
                    <Text style={s.required}> *</Text>
                  ) : (
                    <Text style={s.optional}> (optional)</Text>
                  )}
                </Text>
              )}
              <TextInput
                style={s.textArea}
                placeholder={
                  isCancel
                    ? "Why are you cancelling this leave?"
                    : isReject
                    ? "Explain the reason to the employee"
                    : "Add a note for the employee"
                }
                placeholderTextColor={theme.textMuted}
                value={note}
                onChangeText={setNote}
                multiline
                numberOfLines={3}
                maxLength={500}
                textAlignVertical="top"
              />
            </ScrollView>

            <View style={s.btnRow}>
              <TouchableOpacity
                style={[s.btn, s.btnRowItem, s.btnCancel]}
                activeOpacity={0.7}
                onPress={onCancel}>
                <Text style={[s.btnText, s.btnCancelText]}>
                  {isCancel ? "Back" : "Cancel"}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  s.btn,
                  s.btnRowItem,
                  isDanger ? s.btnReject : s.btnApprove,
                  !canSubmit && s.btnDisabled,
                ]}
                activeOpacity={0.8}
                disabled={!canSubmit}
                onPress={handleSubmit}>
                <Text style={s.btnText}>{submitLabel}</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </AppModal>
  );
};

const styles = theme =>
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
