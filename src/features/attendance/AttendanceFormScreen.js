// Form laporan kerja harian: tanggal kerja, jam mulai–selesai, apa yang dikerjakan, tanggal tugas, dan foto kerja wajib.
// Juga dipakai untuk mengubah laporan dan untuk "Copy to new request" dari laporan yang ditolak.
import React, {useState, useEffect, useRef, useMemo} from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import {useNavigation, useRoute} from "@react-navigation/native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {launchCamera} from "react-native-image-picker";
import Screen from "../../presentation/components/common/Screen";
import Button from "../../presentation/components/common/Button";
import Input from "../../presentation/components/common/Input";
import ConfirmModal from "../../presentation/components/common/ConfirmModal";
import {CustomDatePicker} from "../../presentation/components/common/CustomDatePicker";
import {useDialog} from "../../presentation/hooks/useDialog";
import {useCameraPermission} from "../../presentation/hooks/useCameraPermission";
import {usePhotoStamp} from "../../presentation/hooks/usePhotoStamp";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS} from "../../presentation/theme/spacing";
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
import {
  toDateKey,
  fromDateKey,
  toTimeKey,
  fromTimeKey,
  earliestWorkDay,
  formatWorkDate,
  minutesBetween,
  formatDuration,
} from "./attendanceFormat";

const AttendanceFormScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();
  const route = useRoute();
  const {dialogProps, show} = useDialog();
  const ensureCamera = useCameraPermission(show);
  const stampPhoto = usePhotoStamp();

  // Dibuka dari Edit (param attendance), dari Copy to new request (param copyFrom),
  // atau dari hari terlewat di kartu Today (param workDate).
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

  // Isian awal: dari laporan yang diubah/disalin, atau kosong dengan tanggal hari ini.
  let source = editing;
  if (!source) {
    source = copyFrom;
  }
  const startForm = {
    workDate: toDateKey(new Date()),
    taskReceived: toDateKey(new Date()),
    taskDue: toDateKey(new Date()),
    startTime: "08:00",
    endTime: "17:00",
    activity: "",
  };
  if (source) {
    startForm.workDate = source.workDate;
    startForm.taskReceived = source.attendanceDateTaskReceived;
    startForm.taskDue = source.attendanceTaskDueDate;
    startForm.startTime = source.attendanceStartTime;
    startForm.endTime = source.attendanceEndTime;
    startForm.activity = source.attendanceActivity;
  } else if (missedDay) {
    startForm.workDate = missedDay;
    startForm.taskReceived = missedDay;
    startForm.taskDue = missedDay;
  }

  const [form, setForm] = useState(startForm);
  const [photo, setPhoto] = useState(null);
  const [today, setToday] = useState(new Date());
  const [teamMessage, setTeamMessage] = useState(null);
  const [checkingTeam, setCheckingTeam] = useState(!isEdit);
  // Kolom yang sedang dipilih lewat pemilih tanggal/jam, atau null.
  const [pickerField, setPickerField] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [stamping, setStamping] = useState(false);
  const [changed, setChanged] = useState(false);
  const [sending, setSending] = useState(false);
  // Setelah terkirim, layar boleh ditutup tanpa pertanyaan "Discard changes?".
  const sentRef = useRef(false);

  // Ambil "hari ini" dari Service supaya batas 3 hari tidak ikut jam HP.
  // Untuk laporan baru, cek juga Talent sudah di Team.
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
        setCheckingTeam(false);
      }
    }
    loadToday();
    if (!isEdit) {
      loadTeam();
    }
  }, [isEdit]);

  // Tanya dulu sebelum keluar kalau form sudah diubah, termasuk lewat tombol back Android.
  // Salinan dari laporan ditolak juga dianggap berubah karena isinya belum terkirim.
  const hasChanges = changed || copyFrom !== null;
  useEffect(() => {
    const unsubscribe = navigation.addListener("beforeRemove", event => {
      if (!hasChanges || sentRef.current) {
        return;
      }
      event.preventDefault();
      show({
        type: "confirm",
        variant: "warning",
        title: "Discard changes?",
        message: "Your work log won't be saved.",
        confirmText: "Discard",
        cancelText: "Keep editing",
        confirmVariant: "destructive",
        onConfirm: () => navigation.dispatch(event.data.action),
      });
    });
    return unsubscribe;
  }, [navigation, hasChanges, show]);

  // Ubah satu isian. Tanggal tugas ikut dirapikan supaya tidak melewati tanggal kerja.
  function setField(field, value) {
    const next = {...form};
    next[field] = value;
    if (next.taskReceived > next.workDate) {
      next.taskReceived = next.workDate;
    }
    if (next.taskDue < next.taskReceived) {
      next.taskDue = next.taskReceived;
    }
    setForm(next);
    setChanged(true);
  }

  // Ambil foto kerja dari kamera lalu beri stempel waktu dan nama.
  async function takePhoto() {
    const allowed = await ensureCamera("take a photo of your work");
    if (!allowed) {
      return;
    }
    const result = await launchCamera({
      mediaType: "photo",
      cameraType: "back",
      quality: 0.7,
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
    setStamping(true);
    try {
      const stamped = await stampPhoto(result.assets[0]);
      setPhoto(stamped);
      setChanged(true);
      const nextErrors = {...fieldErrors};
      delete nextErrors.attendanceFile;
      setFieldErrors(nextErrors);
    } catch (error) {
      setFieldErrors({...fieldErrors, attendanceFile: error.message});
    } finally {
      setStamping(false);
    }
  }

  // Kirim. Foto dicek di HP dulu, isian lain dicek Service.
  async function handleSend() {
    if (!isEdit && !photo) {
      setFieldErrors({attendanceFile: "Add a photo of your work"});
      return;
    }
    setSending(true);
    setFieldErrors({});
    const body = {...form, activity: form.activity.trim()};
    try {
      let message;
      if (isEdit) {
        message = await updateAttendance(editing.id, body, photo);
      } else {
        message = await createAttendance(body, photo);
      }
      sentRef.current = true;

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
      // Laporan baru yang gagal karena tidak tersambung disimpan sebagai draf, lalu kembali ke daftar.
      let savedAsDraft = false;
      if (!isEdit && isOfflineError(error)) {
        savedAsDraft = await saveDraft("attendance", {form: body}, [photo]);
      }
      if (savedAsDraft) {
        sentRef.current = true;
        navigation.navigate("Home", {
          screen: "Attendance",
          params: {sentMessage: DRAFT_SAVED_MESSAGE},
        });
      } else if (error.fieldErrors) {
        // Kolom yang salah ditandai dari balasan 422. Pesan lain tampil di dialog.
        setFieldErrors(error.fieldErrors);
      } else {
        show({
          type: "info",
          variant: "error",
          title: "Couldn't send your work log",
          message: error.message,
        });
      }
    } finally {
      setSending(false);
    }
  }

  // Pengaturan pemilih tanggal/jam untuk kolom yang sedang dipilih.
  function pickerProps() {
    if (pickerField === "startTime" || pickerField === "endTime") {
      return {mode: "time", date: fromTimeKey(form[pickerField])};
    }
    const props = {mode: "date", date: fromDateKey(form[pickerField])};
    if (pickerField === "workDate") {
      props.minimumDate = earliestWorkDay(today);
      props.maximumDate = today;
    }
    if (pickerField === "taskReceived") {
      props.maximumDate = fromDateKey(form.workDate);
    }
    if (pickerField === "taskDue") {
      props.minimumDate = fromDateKey(form.taskReceived);
    }
    return props;
  }

  function handlePicked(value) {
    const field = pickerField;
    setPickerField(null);
    if (field === "startTime" || field === "endTime") {
      setField(field, toTimeKey(value));
    } else {
      setField(field, toDateKey(value));
    }
  }

  // Satu kolom pilihan (tanggal atau jam) dengan label dan pesan galat.
  function renderSelector(label, field, text, errorKey) {
    let error = null;
    if (errorKey && fieldErrors[errorKey]) {
      error = fieldErrors[errorKey];
    }
    return (
      <View style={s.field}>
        <Text style={s.label}>{label}</Text>
        <TouchableOpacity
          style={[s.selector, error && s.selectorError]}
          onPress={() => setPickerField(field)}
          disabled={sending}>
          <Text style={s.selectorText}>{text}</Text>
        </TouchableOpacity>
        {error && <Text style={s.errorText}>{error}</Text>}
      </View>
    );
  }

  function renderPhoto() {
    let uri = null;
    if (photo) {
      uri = photo.uri;
    } else if (editing && editing.fileUrl) {
      uri = editing.fileUrl;
    }
    const error = fieldErrors.attendanceFile;
    return (
      <View style={s.field}>
        <Text style={s.label}>Photo</Text>
        {uri ? (
          <View>
            <Image source={{uri: uri}} style={s.photo} resizeMode="cover" />
            <Button
              title="Retake"
              variant="tonal"
              leftIcon="camera"
              loading={stamping}
              disabled={sending}
              onPress={takePhoto}
              style={s.retake}
            />
          </View>
        ) : (
          <TouchableOpacity
            style={[s.photoBox, error && s.photoBoxError]}
            onPress={takePhoto}
            disabled={sending || stamping}>
            {stamping ? (
              <ActivityIndicator color={theme.primaryBlue} />
            ) : (
              <>
                <Icon
                  name="camera-outline"
                  size={32}
                  color={theme.primaryBlue}
                />
                <Text style={s.photoBoxText}>Add a photo of your work</Text>
              </>
            )}
          </TouchableOpacity>
        )}
        {error && <Text style={s.errorText}>{error}</Text>}
      </View>
    );
  }

  let barStyle = "dark-content";
  if (theme.isDark) {
    barStyle = "light-content";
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
  const totalMinutes = minutesBetween(form.startTime, form.endTime);
  // Laporan baru tidak bisa dikirim kalau Talent belum di Team.
  const blocked = !isEdit && teamMessage !== null;

  return (
    <Screen style={s.container}>
      <StatusBar barStyle={barStyle} backgroundColor={theme.white} />

      <View style={s.header}>
        <TouchableOpacity
          style={s.iconButton}
          onPress={() => navigation.goBack()}
          accessibilityLabel="Back">
          <Icon name="arrow-left" size={24} color={theme.textMain} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>{title}</Text>
        <View style={s.iconButton} />
      </View>

      {checkingTeam ? (
        <View style={s.centerContainer}>
          <ActivityIndicator size="large" color={theme.primaryBlue} />
        </View>
      ) : (
        <KeyboardAvoidingView style={s.flex} behavior={keyboardBehavior}>
          <ScrollView
            contentContainerStyle={s.content}
            keyboardShouldPersistTaps="handled">
            {blocked && (
              <View style={s.infoBox}>
                <Icon
                  name="information-outline"
                  size={22}
                  color={theme.primaryBlue}
                />
                <Text style={s.infoText}>{teamMessage}</Text>
              </View>
            )}

            {renderSelector(
              "Work date",
              "workDate",
              formatWorkDate(form.workDate),
              "AttendanceWorkDate",
            )}
            {!fieldErrors.AttendanceWorkDate && (
              <Text style={s.hintAbove}>Up to 3 days back</Text>
            )}

            <View style={s.pair}>
              <View style={s.flex}>
                {renderSelector(
                  "Start time",
                  "startTime",
                  form.startTime,
                  "AttendanceStartTime",
                )}
              </View>
              <View style={s.flex}>
                {renderSelector(
                  "End time",
                  "endTime",
                  form.endTime,
                  "AttendanceEndTime",
                )}
              </View>
            </View>
            {totalMinutes > 0 && (
              <Text style={s.hintAbove}>
                Total {formatDuration(totalMinutes)}
              </Text>
            )}

            <Input
              label="What did you work on?"
              placeholder="One task per line"
              value={form.activity}
              onChangeText={text => setField("activity", text)}
              error={fieldErrors.AttendanceActivity}
              style={s.textArea}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              editable={!sending}
            />

            <View style={s.pair}>
              <View style={s.flex}>
                {renderSelector(
                  "Task received",
                  "taskReceived",
                  formatWorkDate(form.taskReceived),
                  "AttendanceDateTaskReceived",
                )}
              </View>
              <View style={s.flex}>
                {renderSelector(
                  "Due date",
                  "taskDue",
                  formatWorkDate(form.taskDue),
                  "AttendanceTaskDueDate",
                )}
              </View>
            </View>

            {renderPhoto()}
          </ScrollView>

          <View style={s.footer}>
            <Button
              title={sendTitle}
              size="large"
              fullWidth
              loading={sending}
              disabled={blocked || stamping}
              onPress={handleSend}
            />
          </View>
        </KeyboardAvoidingView>
      )}

      {pickerField !== null && (
        <CustomDatePicker
          visible={pickerField !== null}
          {...pickerProps()}
          onConfirm={handlePicked}
          onCancel={() => setPickerField(null)}
        />
      )}
      <ConfirmModal {...dialogProps} />
    </Screen>
  );
};

const createStyles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    flex: {
      flex: 1,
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
    centerContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
    },
    content: {
      ...surface.content(560),
      padding: SPACING.md,
    },
    infoBox: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.sm,
      padding: SPACING.md,
      marginBottom: SPACING.md,
      borderRadius: RADIUS.md,
      backgroundColor: theme.primaryBlueLight,
    },
    infoText: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textMain,
      flex: 1,
    },
    field: {
      marginBottom: SPACING.md,
    },
    pair: {
      flexDirection: "row",
      gap: SPACING.sm,
    },
    label: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textBody,
      marginBottom: SPACING.xs,
    },
    selector: {
      minHeight: 48,
      justifyContent: "center",
      backgroundColor: theme.white,
      borderRadius: RADIUS.md,
      borderWidth: 1,
      borderColor: theme.border,
      paddingHorizontal: SPACING.md,
    },
    selectorError: {
      borderColor: theme.errorColor,
    },
    selectorText: {
      ...TYPOGRAPHY.body,
      color: theme.text,
    },
    hintAbove: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
      marginTop: -SPACING.sm,
      marginBottom: SPACING.md,
    },
    errorText: {
      ...TYPOGRAPHY.footnote,
      color: theme.errorColor,
      marginTop: SPACING.xs,
    },
    textArea: {
      minHeight: 110,
      paddingTop: SPACING.sm,
    },
    photoBox: {
      minHeight: 140,
      justifyContent: "center",
      alignItems: "center",
      gap: SPACING.sm,
      borderRadius: RADIUS.md,
      borderWidth: 1.5,
      borderStyle: "dashed",
      borderColor: theme.borderStrong,
      backgroundColor: theme.white,
    },
    photoBoxError: {
      borderColor: theme.errorColor,
    },
    photoBoxText: {
      ...TYPOGRAPHY.subheadline,
      color: theme.primaryBlue,
    },
    photo: {
      width: "100%",
      height: 220,
      borderRadius: RADIUS.md,
    },
    retake: {
      marginTop: SPACING.sm,
    },
    footer: {
      paddingHorizontal: SPACING.md,
      paddingTop: SPACING.sm,
      paddingBottom: SPACING.md,
      backgroundColor: theme.background,
      borderTopWidth: 1,
      borderTopColor: theme.separator,
    },
  });

export default AttendanceFormScreen;
