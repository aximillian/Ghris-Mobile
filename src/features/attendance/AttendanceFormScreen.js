import {useFormFocus} from "../../presentation/hooks/useFormFocus";
import FormMessage from "../../presentation/components/common/FormMessage";
import React, {useState, useEffect, useMemo} from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import {useNavigation, useRoute} from "@react-navigation/native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import Screen from "../../presentation/components/common/Screen";
import ScreenHeader from "../../presentation/components/common/ScreenHeader";
import SkeletonCards from "../../presentation/components/common/SkeletonCards";
import Button from "../../presentation/components/common/Button";
import ConfirmModal from "../../presentation/components/common/ConfirmModal";
import {useDialog} from "../../presentation/hooks/useDialog";
import {useDiscardGuard} from "../../presentation/hooks/useDiscardGuard";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS, SCREEN_MARGIN} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";
import {ServerClock} from "../../shared/utils/ServerClock";
import {
  saveDraft,
  isOfflineError,
  DRAFT_SAVED_MESSAGE,
} from "../../shared/utils/drafts";
import {
  getAttendanceSummary,
  createAttendance,
  updateAttendance,
} from "./attendanceApi";
import {buildStartForm} from "./attendanceFormat";
import AttendanceFormFields from "./AttendanceFormFields";
import AttendancePhotoField from "./AttendancePhotoField";

// Isi form laporan kerja.
function AttendanceFormScreen() {
  const {scrollRef, fieldRef, revealErrors} = useFormFocus([
    "AttendanceWorkDate",
    "AttendanceStartTime",
    "AttendanceEndTime",
    "AttendanceActivity",
    "AttendanceDateTaskReceived",
    "AttendanceTaskDueDate",
    "attendanceFile",
  ]);
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();
  const route = useRoute();
  const {dialogProps, show} = useDialog();

  // Asal pembukaan form.
  let editing = null;
  let copyFrom = null;
  let missedDay = null;
  if (route.params) {
    if (route.params.attendance) {
      editing = route.params.attendance;
    }
    if (route.params.copyFrom) {
      copyFrom = route.params.copyFrom;
    }
    if (route.params.workDate) {
      missedDay = route.params.workDate;
    }
  }
  const isEdit = editing !== null;

  // Isian awal form.
  let source = editing;
  if (!source) {
    source = copyFrom;
  }
  const startForm = buildStartForm(source, missedDay);

  const [form, setForm] = useState(startForm);
  const [photo, setPhoto] = useState(null);
  const [today, setToday] = useState(new Date());
  const [teamMessage, setTeamMessage] = useState(null);
  const [isCheckingTeam, setIsCheckingTeam] = useState(!isEdit);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [isStamping, setIsStamping] = useState(false);
  const [hasEdited, setHasEdited] = useState(false);
  const [isSending, setIsSending] = useState(false);

  // Ambil hari ini dari Service.
  useEffect(() => {
    async function loadToday() {
      const synced = await ServerClock.sync();
      if (synced) {
        setToday(ServerClock.now());
      }
    }
    async function loadTeam() {
      try {
        const summary = await getAttendanceSummary();
        setTeamMessage(summary.teamMessage);
      } catch (error) {
        // Kalau gagal dicek, Service tetap menolak saat dikirim.
        setTeamMessage(null);
      } finally {
        setIsCheckingTeam(false);
      }
    }
    loadToday();
    if (!isEdit) {
      loadTeam();
    }
  }, [isEdit]);

  // Salinan dianggap sudah berubah.
  const hasChanges = hasEdited || copyFrom !== null;
  const allowLeave = useDiscardGuard(
    hasChanges,
    show,
    "Your work log won't be saved.",
  );

  // Ubah satu isian.
  function setField(field, value) {
    const nextForm = {...form};
    nextForm[field] = value;
    if (nextForm.taskReceived > nextForm.workDate) {
      nextForm.taskReceived = nextForm.workDate;
    }
    if (nextForm.taskDue < nextForm.taskReceived) {
      nextForm.taskDue = nextForm.taskReceived;
    }
    setForm(nextForm);
    setHasEdited(true);
  }

  // Simpan foto berstempel.
  function handlePhoto(stamped) {
    setPhoto(stamped);
    setHasEdited(true);
    const nextErrors = {...fieldErrors};
    delete nextErrors.attendanceFile;
    setFieldErrors(nextErrors);
  }

  // Stempel gagal: tampilkan pesannya di bawah kolom foto.
  function handlePhotoError(message) {
    setFieldErrors({...fieldErrors, attendanceFile: message});
  }

  // Kirim. Foto dicek di HP dulu, isian lain dicek Service.
  async function handleSend() {
    if (!isEdit && !photo) {
      setFieldErrors({attendanceFile: "Add a photo of your work"});
      return;
    }
    setIsSending(true);
    setFieldErrors({});
    setFormError(null);
    const body = {...form, activity: form.activity.trim()};
    try {
      let message;
      if (isEdit) {
        message = await updateAttendance(editing.id, body, photo);
      } else {
        message = await createAttendance(body, photo);
      }
      allowLeave();

      // Ubah: kembali ke detail. Baru: kembali ke tab Attendance.
      if (isEdit) {
        navigation.navigate("AttendanceDetail", {
          attendanceId: editing.id,
          sentMessage: message,
        });
      } else {
        navigation.navigate("Home", {
          screen: "Attendance",
          params: {sentMessage: message},
        });
      }
    } catch (error) {
      // Simpan draf kalau tidak tersambung.
      let savedAsDraft = false;
      if (!isEdit && isOfflineError(error)) {
        savedAsDraft = await saveDraft("attendance", {form: body}, [photo]);
      }
      if (savedAsDraft) {
        allowLeave();
        navigation.navigate("Home", {
          screen: "Attendance",
          params: {sentMessage: DRAFT_SAVED_MESSAGE},
        });
      } else if (error.fieldErrors) {
        // Tandai kolom dari balasan 422.
        setFieldErrors(error.fieldErrors);
        revealErrors(error.fieldErrors);
      } else {
        setFormError(error.message);
      }
    } finally {
      setIsSending(false);
    }
  }

  let keyboardBehavior = "height";
  if (Platform.OS === "ios") {
    keyboardBehavior = "padding";
  }
  let title = "Log work";
  let sendTitle = "Send";
  if (isEdit) {
    title = "Edit work log";
    sendTitle = "Save changes";
  }
  // Foto baru, atau foto lama saat mengubah laporan.
  let photoUri = null;
  if (photo) {
    photoUri = photo.uri;
  } else if (editing && editing.fileUrl) {
    photoUri = editing.fileUrl;
  }
  // Laporan baru tidak bisa dikirim kalau Talent belum di Team.
  const isBlocked = !isEdit && teamMessage !== null;

  return (
    <Screen style={styles.container}>
      <ScreenHeader title={title} onBack={() => navigation.goBack()} />

      {isCheckingTeam ? (
        <View style={styles.centerContainer}>
          <SkeletonCards count={2} lines={2} />
        </View>
      ) : (
        <KeyboardAvoidingView style={styles.flex} behavior={keyboardBehavior}>
          <ScrollView
            ref={scrollRef}
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled">
            {isBlocked && (
              <View style={styles.infoBox}>
                <Icon
                  name="information-outline"
                  size={22}
                  color={theme.primaryBlue}
                />
                <Text style={styles.infoText}>{teamMessage}</Text>
              </View>
            )}

            {!isBlocked && (
              <>
                <AttendanceFormFields
                  fieldRef={fieldRef}
                  form={form}
                  fieldErrors={fieldErrors}
                  today={today}
                  isSending={isSending}
                  onChangeField={setField}
                />

                <AttendancePhotoField
                  fieldRef={fieldRef("attendanceFile")}
                  photoUri={photoUri}
                  error={fieldErrors.attendanceFile}
                  isStamping={isStamping}
                  isSending={isSending}
                  show={show}
                  onStampingChange={setIsStamping}
                  onPhoto={handlePhoto}
                  onPhotoError={handlePhotoError}
                />
              </>
            )}
          </ScrollView>

          {!isBlocked && (
            <View style={styles.footer}>
              <FormMessage message={formError} />
              <Button
                title={sendTitle}
                size="large"
                fullWidth
                loading={isSending}
                disabled={isBlocked || isStamping}
                onPress={handleSend}
              />
            </View>
          )}
        </KeyboardAvoidingView>
      )}

      <ConfirmModal {...dialogProps} />
    </Screen>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.canvas,
    },
    flex: {
      flex: 1,
    },
    centerContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
    },
    content: {
      ...surface.content(560),
      padding: SCREEN_MARGIN,
    },
    infoBox: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.sm,
      padding: SPACING.md,
      marginBottom: SPACING.md,
      borderRadius: RADIUS.tile,
      backgroundColor: theme.primaryBlueLight,
    },
    infoText: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textMain,
      flex: 1,
    },
    footer: {
      paddingHorizontal: SCREEN_MARGIN,
      paddingTop: SPACING.sm,
      paddingBottom: SPACING.md,
      backgroundColor: theme.white,
      borderTopWidth: 1,
      borderTopColor: theme.separator,
    },
  });

export default AttendanceFormScreen;
