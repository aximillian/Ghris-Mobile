// Form cuti untuk Talent: jenis cuti, tanggal (boleh beberapa hari), alasan, dan lampiran opsional. Juga dipakai untuk mengubah.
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
import {launchCamera, launchImageLibrary} from "react-native-image-picker";
import Screen from "../../presentation/components/common/Screen";
import Button from "../../presentation/components/common/Button";
import Input from "../../presentation/components/common/Input";
import AppModal from "../../presentation/components/common/AppModal";
import ConfirmModal from "../../presentation/components/common/ConfirmModal";
import {MultiDatePicker} from "../../presentation/components/common/MultiDatePicker";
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
import {getLeaveTypes, createLeave, updateLeave} from "./leaveApi";
import {formatDayChip, formatDayCount} from "./leaveFormat";

// Cuti boleh diajukan sampai 7 hari ke belakang. Service tetap mengecek ulang.
const DAYS_BACK = 7;

// Tanggal paling awal yang boleh dipilih, dihitung dari hari ini.
function earliestDay(today) {
  const day = new Date(today);
  day.setDate(day.getDate() - DAYS_BACK);
  return day;
}

const LeaveFormScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();
  const route = useRoute();
  const {dialogProps, show} = useDialog();
  const ensureCamera = useCameraPermission(show);
  const stampPhoto = usePhotoStamp();

  // Dibuka dari tombol Edit di detail: param berisi pengajuan yang diubah.
  let editing = null;
  if (route.params && route.params.leaveRequest) {
    editing = route.params.leaveRequest;
  }
  const isEdit = editing !== null;

  let startTypeId = "";
  let startTypeName = "";
  let startDays = [];
  let startReason = "";
  if (editing) {
    startTypeId = editing.leaveTypeId;
    startTypeName = editing.leaveTypeName;
    startDays = editing.days;
    startReason = editing.leaveRequestReason;
  }

  const [leaveTypes, setLeaveTypes] = useState([]);
  const [loadingTypes, setLoadingTypes] = useState(true);
  const [typeId, setTypeId] = useState(startTypeId);
  const [typeName, setTypeName] = useState(startTypeName);
  const [days, setDays] = useState(startDays);
  const [reason, setReason] = useState(startReason);
  const [photo, setPhoto] = useState(null);
  const [minDate, setMinDate] = useState(earliestDay(new Date()));
  const [showTypePicker, setShowTypePicker] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [stamping, setStamping] = useState(false);
  // Setelah terkirim, layar boleh ditutup tanpa pertanyaan "Discard changes?".
  const sentRef = useRef(false);

  // Isian dianggap berubah kalau berbeda dari isian awal.
  const hasChanges =
    typeId !== startTypeId ||
    days.join(",") !== startDays.join(",") ||
    reason !== startReason ||
    photo !== null;

  // Muat jenis cuti, lalu ambil "hari ini" dari Service supaya batas 7 hari tidak ikut jam HP.
  useEffect(() => {
    async function loadTypes() {
      try {
        const types = await getLeaveTypes();
        setLeaveTypes(types);
      } catch (error) {
        show({
          type: "info",
          variant: "error",
          title: "Couldn't load leave types",
          message: error.message,
        });
      } finally {
        setLoadingTypes(false);
      }
    }
    async function loadToday() {
      const synced = await ServerClock.sync();
      if (synced) {
        setMinDate(earliestDay(ServerClock.now()));
      }
    }
    loadTypes();
    loadToday();
  }, [show]);

  // Tanya dulu sebelum keluar kalau form sudah diisi, termasuk lewat tombol back Android.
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
        message: "Your leave request won't be saved.",
        confirmText: "Discard",
        cancelText: "Keep editing",
        confirmVariant: "destructive",
        onConfirm: () => navigation.dispatch(event.data.action),
      });
    });
    return unsubscribe;
  }, [navigation, hasChanges, show]);

  function chooseType(type) {
    setTypeId(type.id);
    setTypeName(type.name);
    setShowTypePicker(false);
  }

  // Ambil lampiran dari kamera lalu beri stempel waktu dan nama, sama seperti presensi (§4.2, POC-24).
  async function takePhoto() {
    const allowed = await ensureCamera("take a photo of your leave document");
    if (!allowed) {
      return;
    }
    const result = await launchCamera({
      mediaType: "photo",
      quality: 0.8,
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
    } catch (error) {
      show({
        type: "info",
        variant: "error",
        title: "Couldn't use this photo",
        message: error.message,
      });
    } finally {
      setStamping(false);
    }
  }

  // Ambil lampiran dari galeri.
  function choosePhoto() {
    launchImageLibrary({mediaType: "photo", quality: 0.8}, response => {
      if (response.errorCode) {
        show({
          type: "info",
          variant: "error",
          title: "Couldn't open your photos",
          message: "Try again.",
        });
        return;
      }
      if (response.assets && response.assets.length > 0) {
        setPhoto(response.assets[0]);
      }
    });
  }

  // Kirim pengajuan baru atau simpan perubahan. Service mengecek semua isian.
  async function handleSend() {
    setSending(true);
    setFieldErrors({});
    let file = null;
    if (photo) {
      let fileName = photo.fileName;
      if (!fileName) {
        fileName = "leave_attachment.jpg";
      }
      file = {uri: photo.uri, type: photo.type, name: fileName};
    }
    try {
      let message;
      if (isEdit) {
        message = await updateLeave(editing.id, typeId, days, reason.trim());
      } else {
        message = await createLeave(typeId, days, reason.trim(), file);
      }
      sentRef.current = true;

      // Ubah: kembali ke detail. Baru: kembali ke tab Leave, pengajuan baru di paling atas.
      if (isEdit) {
        navigation.navigate("LeaveDetail", {
          leaveRequestId: editing.id,
          sentMessage: message,
        });
      } else {
        navigation.navigate("Home", {
          screen: "Leave",
          params: {sentMessage: message},
        });
      }
    } catch (error) {
      // Pengajuan baru yang gagal karena tidak tersambung disimpan sebagai draf, lalu kembali ke daftar.
      let savedAsDraft = false;
      if (!isEdit && isOfflineError(error)) {
        const data = {
          typeId: typeId,
          typeName: typeName,
          days: days,
          reason: reason.trim(),
        };
        savedAsDraft = await saveDraft("leave", data, [file]);
      }
      if (savedAsDraft) {
        sentRef.current = true;
        navigation.navigate("Home", {
          screen: "Leave",
          params: {sentMessage: DRAFT_SAVED_MESSAGE},
        });
      } else if (error.fieldErrors) {
        // Kolom yang salah ditandai dari balasan 422. Pesan lain tampil di dialog.
        setFieldErrors(error.fieldErrors);
      } else {
        show({
          type: "info",
          variant: "error",
          title: "Couldn't send your request",
          message: error.message,
        });
      }
    } finally {
      setSending(false);
    }
  }

  function renderTypePicker() {
    return (
      <AppModal
        visible={showTypePicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowTypePicker(false)}>
        <View style={s.sheetOverlay}>
          <View style={s.sheet}>
            <View style={s.sheetHeader}>
              <Text style={s.sheetTitle}>Leave type</Text>
              <TouchableOpacity
                style={s.iconButton}
                onPress={() => setShowTypePicker(false)}
                accessibilityLabel="Close">
                <Icon name="close" size={24} color={theme.textMain} />
              </TouchableOpacity>
            </View>
            <ScrollView>
              {leaveTypes.map(type => (
                <TouchableOpacity
                  key={type.id}
                  style={s.sheetItem}
                  onPress={() => chooseType(type)}>
                  <Text style={s.sheetItemText}>{type.name}</Text>
                  {type.id === typeId && (
                    <Icon name="check" size={20} color={theme.primaryBlue} />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </AppModal>
    );
  }

  function renderAttachment() {
    // Lampiran tidak bisa diganti saat mengubah pengajuan.
    if (isEdit) {
      return null;
    }
    return (
      <View style={s.field}>
        <Text style={s.label}>Attachment (optional)</Text>
        {photo ? (
          <View style={s.photoRow}>
            <Image source={{uri: photo.uri}} style={s.photo} />
            <View style={s.photoActions}>
              <Button
                title="Change"
                variant="tonal"
                size="small"
                onPress={choosePhoto}
              />
              <Button
                title="Remove"
                variant="tertiary"
                size="small"
                onPress={() => setPhoto(null)}
              />
            </View>
          </View>
        ) : (
          <View style={s.photoButtons}>
            <Button
              title="Take photo"
              variant="tonal"
              leftIcon="camera"
              loading={stamping}
              onPress={takePhoto}
              style={s.flex}
            />
            <Button
              title="Choose from gallery"
              variant="tonal"
              leftIcon="image"
              onPress={choosePhoto}
              style={s.flex}
            />
          </View>
        )}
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
  let title = "New leave request";
  let sendTitle = "Send request";
  if (isEdit) {
    title = "Edit leave request";
    sendTitle = "Save changes";
  }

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

      {loadingTypes ? (
        <View style={s.centerContainer}>
          <ActivityIndicator size="large" color={theme.primaryBlue} />
        </View>
      ) : (
        <KeyboardAvoidingView style={s.flex} behavior={keyboardBehavior}>
          <ScrollView
            contentContainerStyle={s.content}
            keyboardShouldPersistTaps="handled">
            {/* Jenis cuti */}
            <View style={s.field}>
              <Text style={s.label}>Leave type</Text>
              <TouchableOpacity
                style={[s.selector, fieldErrors.LeaveTypeId && s.selectorError]}
                onPress={() => setShowTypePicker(true)}
                disabled={sending}>
                <Text style={typeName ? s.selectorText : s.placeholder}>
                  {typeName || "Choose a leave type"}
                </Text>
                <Icon
                  name="chevron-down"
                  size={20}
                  color={theme.textSecondary}
                />
              </TouchableOpacity>
              {fieldErrors.LeaveTypeId && (
                <Text style={s.errorText}>{fieldErrors.LeaveTypeId}</Text>
              )}
            </View>

            {/* Tanggal cuti, boleh beberapa hari yang tidak berurutan */}
            <View style={s.field}>
              <Text style={s.label}>Dates</Text>
              <TouchableOpacity
                style={[s.selector, fieldErrors.days && s.selectorError]}
                onPress={() => setShowDatePicker(true)}
                disabled={sending}>
                <Text style={days.length > 0 ? s.selectorText : s.placeholder}>
                  {days.length > 0
                    ? `${formatDayCount(days.length)} selected`
                    : "Pick your days"}
                </Text>
                <Icon name="calendar" size={20} color={theme.primaryBlue} />
              </TouchableOpacity>
              {fieldErrors.days ? (
                <Text style={s.errorText}>{fieldErrors.days}</Text>
              ) : (
                <Text style={s.hint}>Up to 7 days back</Text>
              )}
              {days.length > 0 && (
                <View style={s.chipRow}>
                  {days.map(day => (
                    <View key={day} style={s.chip}>
                      <Text style={s.chipText}>{formatDayChip(day)}</Text>
                    </View>
                  ))}
                </View>
              )}
            </View>

            {/* Alasan */}
            <Input
              label="Reason"
              placeholder="Why do you need this leave?"
              value={reason}
              onChangeText={setReason}
              error={fieldErrors.LeaveRequestReason}
              style={s.textArea}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              editable={!sending}
            />

            {renderAttachment()}
          </ScrollView>

          <View style={s.footer}>
            <Button
              title={sendTitle}
              size="large"
              fullWidth
              loading={sending}
              disabled={stamping}
              onPress={handleSend}
            />
          </View>
        </KeyboardAvoidingView>
      )}

      <MultiDatePicker
        visible={showDatePicker}
        selectedDates={days}
        minimumDate={minDate}
        onConfirm={picked => {
          setDays(picked);
          setShowDatePicker(false);
        }}
        onCancel={() => setShowDatePicker(false)}
      />
      {renderTypePicker()}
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
    field: {
      marginBottom: SPACING.md,
    },
    label: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textBody,
      marginBottom: SPACING.xs,
    },
    selector: {
      minHeight: 48,
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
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
    placeholder: {
      ...TYPOGRAPHY.body,
      color: theme.textMuted,
    },
    hint: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
      marginTop: SPACING.xs,
    },
    errorText: {
      ...TYPOGRAPHY.footnote,
      color: theme.errorColor,
      marginTop: SPACING.xs,
    },
    chipRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: SPACING.xs,
      marginTop: SPACING.sm,
    },
    chip: {
      backgroundColor: theme.primaryBlueLight,
      borderRadius: RADIUS.full,
      paddingHorizontal: SPACING.sm,
      paddingVertical: 2,
    },
    chipText: {
      ...TYPOGRAPHY.footnote,
      color: theme.primaryBlue,
    },
    textArea: {
      minHeight: 96,
      paddingTop: SPACING.sm,
    },
    photoButtons: {
      flexDirection: "row",
      gap: SPACING.sm,
    },
    photoRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.md,
    },
    photo: {
      width: 96,
      height: 96,
      borderRadius: RADIUS.md,
    },
    photoActions: {
      gap: SPACING.xs,
    },
    footer: {
      paddingHorizontal: SPACING.md,
      paddingTop: SPACING.sm,
      paddingBottom: SPACING.md,
      backgroundColor: theme.background,
      borderTopWidth: 1,
      borderTopColor: theme.separator,
    },
    sheetOverlay: {
      flex: 1,
      backgroundColor: theme.overlay,
      justifyContent: "flex-end",
    },
    sheet: {
      backgroundColor: theme.white,
      borderTopLeftRadius: RADIUS.xl,
      borderTopRightRadius: RADIUS.xl,
      maxHeight: "50%",
      paddingBottom: SPACING.md,
    },
    sheetHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingLeft: SPACING.md,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: theme.border,
    },
    sheetTitle: {
      ...TYPOGRAPHY.headline,
      color: theme.textMain,
    },
    sheetItem: {
      minHeight: 48,
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: SPACING.md,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: theme.border,
    },
    sheetItemText: {
      ...TYPOGRAPHY.body,
      color: theme.textMain,
    },
  });

export default LeaveFormScreen;
