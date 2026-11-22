import React, {useState, useEffect, useMemo} from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import {useNavigation, useRoute} from "@react-navigation/native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import Screen from "../../presentation/components/common/Screen";
import Button from "../../presentation/components/common/Button";
import Input from "../../presentation/components/common/Input";
import ConfirmModal from "../../presentation/components/common/ConfirmModal";
import {useDialog} from "../../presentation/hooks/useDialog";
import {useDiscardGuard} from "../../presentation/hooks/useDiscardGuard";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING} from "../../presentation/theme/spacing";
import {surface} from "../../presentation/theme/commonStyles";
import {ServerClock} from "../../shared/utils/ServerClock";
import {
  saveDraft,
  isOfflineError,
  DRAFT_SAVED_MESSAGE,
} from "../../shared/utils/drafts";
import {getLeaveTypes, createLeave, updateLeave} from "./leaveApi";
import {earliestDay} from "./leaveFormat";
import LeaveTypeField from "./LeaveTypeField";
import LeaveDatesField from "./LeaveDatesField";
import LeaveAttachmentField from "./LeaveAttachmentField";

// Judul, isian cuti, lampiran, dan tombol kirim.
function LeaveFormScreen() {
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();
  const route = useRoute();
  const {dialogProps, show} = useDialog();

  // Pengajuan yang diubah.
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
  const [isLoadingTypes, setIsLoadingTypes] = useState(true);
  const [typeId, setTypeId] = useState(startTypeId);
  const [typeName, setTypeName] = useState(startTypeName);
  const [days, setDays] = useState(startDays);
  const [reason, setReason] = useState(startReason);
  const [photo, setPhoto] = useState(null);
  const [minDate, setMinDate] = useState(earliestDay(new Date()));
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSending, setIsSending] = useState(false);
  const [isStamping, setIsStamping] = useState(false);

  // Isian dianggap berubah kalau berbeda dari isian awal.
  const hasChanges =
    typeId !== startTypeId ||
    days.join(",") !== startDays.join(",") ||
    reason !== startReason ||
    photo !== null;
  const allowLeave = useDiscardGuard(
    hasChanges,
    show,
    "Your leave request won't be saved.",
  );

  // Muat jenis cuti dan hari ini.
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
        setIsLoadingTypes(false);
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

  // Simpan jenis cuti yang dipilih.
  function chooseType(type) {
    setTypeId(type.id);
    setTypeName(type.name);
  }

  // Kirim atau simpan pengajuan.
  async function handleSend() {
    setIsSending(true);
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
      allowLeave();

      // Kembali setelah tersimpan.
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
      // Simpan draf kalau tidak tersambung.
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
        allowLeave();
        navigation.navigate("Home", {
          screen: "Leave",
          params: {sentMessage: DRAFT_SAVED_MESSAGE},
        });
      } else if (error.fieldErrors) {
        // Tandai kolom dari balasan 422.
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
      setIsSending(false);
    }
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
    <Screen style={styles.container}>
      <StatusBar barStyle={barStyle} backgroundColor={theme.white} />

      <View style={styles.header}>
        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => navigation.goBack()}
          accessibilityLabel="Back">
          <Icon name="arrow-left" size={24} color={theme.textMain} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{title}</Text>
        <View style={styles.iconButton} />
      </View>

      {isLoadingTypes ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={theme.primaryBlue} />
        </View>
      ) : (
        <KeyboardAvoidingView style={styles.flex} behavior={keyboardBehavior}>
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled">
            <LeaveTypeField
              leaveTypes={leaveTypes}
              typeId={typeId}
              typeName={typeName}
              error={fieldErrors.LeaveTypeId}
              isSending={isSending}
              onChoose={chooseType}
            />

            <LeaveDatesField
              days={days}
              minDate={minDate}
              error={fieldErrors.days}
              isSending={isSending}
              onChange={setDays}
            />

            <Input
              label="Reason"
              placeholder="Why do you need this leave?"
              value={reason}
              onChangeText={setReason}
              error={fieldErrors.LeaveRequestReason}
              style={styles.textArea}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              editable={!isSending}
            />

            {/* Lampiran tidak bisa diganti saat mengubah pengajuan. */}
            {isEdit ? null : (
              <LeaveAttachmentField
                photo={photo}
                show={show}
                onChange={setPhoto}
                onStampingChange={setIsStamping}
              />
            )}
          </ScrollView>

          <View style={styles.footer}>
            <Button
              title={sendTitle}
              size="large"
              fullWidth
              loading={isSending}
              disabled={isStamping}
              onPress={handleSend}
            />
          </View>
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
    textArea: {
      minHeight: 96,
      paddingTop: SPACING.sm,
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

export default LeaveFormScreen;
