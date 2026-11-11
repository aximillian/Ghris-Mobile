import React, {useCallback, useEffect, useMemo, useState} from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Platform,
  Image,
} from "react-native";
import Screen from "../../components/common/Screen";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {useNavigation, useRoute} from "@react-navigation/native";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING, RADIUS} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";
import {launchCamera} from "react-native-image-picker";
import {diContainer} from "../../../di/container";
import {Logger} from "../../../infrastructure/logger/Logger";
import {CustomDatePicker} from "../../components/common/CustomDatePicker";
import {API_CONFIG} from "../../../shared/constants/ApiConstants";
import {APP_CONSTANTS} from "../../../shared/constants/AppConstants";
import ConfirmModal from "../../components/common/ConfirmModal";
import {useDialog} from "../../hooks/useDialog";
import {usePhotoStamp} from "../../hooks/usePhotoStamp";
import {useCameraPermission} from "../../hooks/useCameraPermission";

import {surface} from "../../theme/commonStyles";

// 'YYYY-MM-DD' menurut tanggal lokal perangkat.
const toLocalDateStr = d =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;

const MAX_BACKDATE_DAYS = APP_CONSTANTS.ATTENDANCE_MAX_BACKDATE_DAYS;

// Hari paling awal yang boleh dipilih sebagai Work Date (00:00 lokal).
const earliestWorkDate = () => {
  const d = new Date();
  return new Date(
    d.getFullYear(),
    d.getMonth(),
    d.getDate() - MAX_BACKDATE_DAYS,
  );
};

const AttendanceFormScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => styles(theme), [theme]);
  const navigation = useNavigation();
  const {dialogProps, show} = useDialog();
  const ensureCamera = useCameraPermission(show);
  const stampPhoto = usePhotoStamp();
  const route = useRoute();

  const editMode = route.params?.editMode || false;
  const attendanceData = route.params?.attendanceData;

  // §3.4: tanggal KERJA (kunci "1 presensi per hari"), default hari ini.
  const [workDate, setWorkDate] = useState(new Date());
  // Saat edit: Work Date tersimpan boleh dipertahankan walau sudah lewat jendela
  // 3 hari (server hanya memeriksa tanggal yang diubah).
  const [savedWorkDate, setSavedWorkDate] = useState(null);
  const [dateTaskReceived, setDateTaskReceived] = useState(new Date());
  const [taskDueDate, setTaskDueDate] = useState(new Date());
  const [activityDetail, setActivityDetail] = useState("");
  const [startTime, setStartTime] = useState(new Date());
  const [endTime, setEndTime] = useState(new Date());
  const [photoUri, setPhotoUri] = useState(null);
  const [projectId, setProjectId] = useState("");

  const [showWorkDatePicker, setShowWorkDatePicker] = useState(false);
  const [showDateTaskReceivedPicker, setShowDateTaskReceivedPicker] =
    useState(false);
  const [showTaskDueDatePicker, setShowTaskDueDatePicker] = useState(false);
  const [showStartTimePicker, setShowStartTimePicker] = useState(false);
  const [showEndTimePicker, setShowEndTimePicker] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isLocalFileUri = useCallback(
    uri => uri.startsWith("file://") || uri.startsWith("content://"),
    [],
  );

  const getDisplayPhotoUri = useCallback(uri => {
    if (uri.startsWith("http://") || uri.startsWith("https://")) {
      return uri;
    }
    if (uri.startsWith("/")) {
      return `${API_CONFIG.baseUrl}${uri}`;
    }
    return uri;
  }, []);

  const getActiveProjectUseCase = useMemo(
    () => diContainer.get("GetActiveProjectUseCase"),
    [],
  );
  const createAttendanceUseCase = useMemo(
    () => diContainer.get("CreateAttendanceUseCase"),
    [],
  );
  const updateAttendanceUseCase = useMemo(
    () => diContainer.get("UpdateAttendanceUseCase"),
    [],
  );

  const loadAttendanceDataForEdit = useCallback(() => {
    try {
      if (!attendanceData) {
        throw new Error("Attendance data is empty");
      }

      const safeDate = value => {
        if (!value) {
          return new Date();
        }
        const d = new Date(value);
        return Number.isNaN(d.getTime()) ? new Date() : d;
      };

      // Parse time strings (HH:mm:ss format)
      const parseTime = timeStr => {
        if (!timeStr || typeof timeStr !== "string") {
          return new Date();
        }
        const [hours, minutes] = timeStr.split(":");
        const parsedHours = Number.parseInt(hours || "0", 10);
        const parsedMinutes = Number.parseInt(minutes || "0", 10);
        const date = new Date();
        date.setHours(
          Number.isNaN(parsedHours) ? 0 : parsedHours,
          Number.isNaN(parsedMinutes) ? 0 : parsedMinutes,
          0,
        );
        return date;
      };

      setProjectId(attendanceData.projectId || "");
      const storedWorkDate = safeDate(
        attendanceData.workDate || attendanceData.attendanceDateTaskReceived,
      );
      setWorkDate(storedWorkDate);
      setSavedWorkDate(storedWorkDate);
      setDateTaskReceived(safeDate(attendanceData.attendanceDateTaskReceived));
      setTaskDueDate(safeDate(attendanceData.attendanceTaskDueDate));
      setActivityDetail(attendanceData.attendanceActivity || "");

      setStartTime(parseTime(attendanceData.attendanceStartTime));
      setEndTime(parseTime(attendanceData.attendanceEndTime));

      if (attendanceData.attendanceFile) {
        setPhotoUri(getDisplayPhotoUri(attendanceData.attendanceFile));
      }

      Logger.info("✅ Loaded attendance data for editing", {
        id: attendanceData.id,
        hasStartTime: !!attendanceData.attendanceStartTime,
        hasEndTime: !!attendanceData.attendanceEndTime,
        hasDueDate: !!attendanceData.attendanceTaskDueDate,
      });
    } catch (error) {
      Logger.error("❌ Failed to load attendance data:", error);
      show({
        type: "info",
        variant: "error",
        title: "Failed to Load",
        message: "Failed to load attendance data",
      });
      navigation.goBack();
    }
  }, [attendanceData, getDisplayPhotoUri, navigation, show]);

  const loadActiveProject = useCallback(async () => {
    try {
      setIsLoading(true);
      const project = await getActiveProjectUseCase.execute();

      // Presensi hanya untuk Talent yang sudah ditempatkan di Team.
      if (!project) {
        show({
          type: "info",
          variant: "error",
          title: "Not Placed in a Team",
          message: "You are not placed in a team yet. Contact your HR.",
          onConfirm: () => navigation.goBack(),
        });
        return;
      }

      setProjectId(project.id);
      Logger.info("✅ Active project loaded:", project.name);
    } catch (error) {
      Logger.error("❌ Failed to load active project:", error);
      show({
        type: "info",
        variant: "error",
        title: "Failed to Load",
        message: "Failed to load team data",
      });
      navigation.goBack();
    } finally {
      setIsLoading(false);
    }
  }, [getActiveProjectUseCase, navigation, show]);

  useEffect(() => {
    if (editMode && attendanceData) {
      loadAttendanceDataForEdit();
    } else {
      loadActiveProject();
    }
  }, [attendanceData, editMode, loadActiveProject, loadAttendanceDataForEdit]);

  const handleOpenCamera = async () => {
    try {
      if (!(await ensureCamera("foto bukti presensi"))) {
        return;
      }

      Logger.info("📷 Opening camera...");

      const result = await launchCamera({
        mediaType: "photo",
        cameraType: "back",
        quality: 0.7,
        saveToPhotos: false,
        includeBase64: false,
      });

      if (result.didCancel) {
        Logger.info("📷 User cancelled camera");
        return;
      }

      if (result.errorCode) {
        Logger.error("❌ Camera error code:", result.errorCode);
        show({
          type: "info",
          variant: "error",
          title: "Camera Error",
          message: `Camera error: ${result.errorMessage || result.errorCode}`,
        });
        return;
      }

      if (result.assets && result.assets[0]) {
        let stamped;
        try {
          stamped = await stampPhoto(result.assets[0]);
        } catch (stampError) {
          Logger.error("❌ Photo stamp error:", stampError);
          show({
            type: "info",
            variant: "error",
            title: "Failed to Process Photo",
            message: stampError.message,
          });
          return;
        }
        const uri = stamped.uri;
        setPhotoUri(uri || null);
        Logger.info("✅ Photo captured:", uri);
        show({
          type: "info",
          variant: "success",
          title: "Photo Captured",
          message: "Photo captured successfully.",
        });
      } else {
        Logger.warn("⚠️ No photo captured");
      }
    } catch (error) {
      Logger.error("❌ Camera error:", error);
      show({
        type: "info",
        variant: "error",
        title: "Failed to Open Camera",
        message:
          error.message ||
          "Failed to open camera. Check camera permission in app settings.",
      });
    }
  };

  const handleSubmit = async () => {
    // Validation
    if (
      !dateTaskReceived ||
      !taskDueDate ||
      !startTime ||
      !endTime ||
      !activityDetail.trim()
    ) {
      show({
        type: "info",
        variant: "warning",
        title: "Required",
        message: "Please complete all required fields.",
      });
      return;
    }

    // §3.4 — sama dengan aturan server, juga saat edit.
    const warn = message =>
      show({type: "info", variant: "warning", title: "Invalid Input", message});
    const dateKey = toLocalDateStr;
    const todayKey = dateKey(new Date());
    if (dateKey(workDate) > todayKey) {
      warn("Work date cannot be in the future.");
      return;
    }
    const keepsSavedDate =
      savedWorkDate && dateKey(workDate) === dateKey(savedWorkDate);
    if (!keepsSavedDate && dateKey(workDate) < dateKey(earliestWorkDate())) {
      warn(`Work date can be at most ${MAX_BACKDATE_DAYS} days in the past.`);
      return;
    }
    if (dateKey(dateTaskReceived) > dateKey(workDate)) {
      warn("Task received date cannot be after the work date.");
      return;
    }
    if (dateKey(taskDueDate) < dateKey(dateTaskReceived)) {
      warn("Task due date cannot be before the task received date.");
      return;
    }
    const minutesOf = d => d.getHours() * 60 + d.getMinutes();
    if (minutesOf(endTime) <= minutesOf(startTime)) {
      warn("End time must be after start time.");
      return;
    }

    if (!projectId) {
      show({
        type: "info",
        variant: "error",
        title: "Error",
        message: "Team not found.",
      });
      return;
    }

    try {
      setIsSubmitting(true);

      // Format dates and times. Tanggal LOKAL — toISOString() memakai UTC dan
      // mundur sehari bila diisi sebelum 07.00 WIB.
      const workDateStr = toLocalDateStr(workDate);
      const dateTaskReceivedStr = toLocalDateStr(dateTaskReceived);
      const taskDueDateStr = toLocalDateStr(taskDueDate);
      const startTimeStr = startTime.toTimeString().split(" ")[0]; // HH:mm:ss
      const endTimeStr = endTime.toTimeString().split(" ")[0]; // HH:mm:ss

      // Only upload newly captured local files. Existing server URLs/paths are not re-uploaded.
      let fileObject;
      if (photoUri && isLocalFileUri(photoUri)) {
        const filename = photoUri.split("/").pop() || "attendance.jpg";
        fileObject = {
          uri:
            Platform.OS === "ios" ? photoUri.replace("file://", "") : photoUri,
          type: "image/jpeg",
          name: filename,
        };
      }

      if (editMode && attendanceData) {
        // Update attendance
        Logger.info("📤 Updating attendance:", {
          attendanceId: attendanceData.id,
          dateTaskReceived: dateTaskReceivedStr,
          taskDueDate: taskDueDateStr,
          startTime: startTimeStr,
          endTime: endTimeStr,
          projectId,
        });

        await updateAttendanceUseCase.execute({
          attendanceId: attendanceData.id,
          attendanceWorkDate: workDateStr,
          attendanceDateTaskReceived: dateTaskReceivedStr,
          attendanceStartTime: startTimeStr,
          attendanceEndTime: endTimeStr,
          attendanceActivity: activityDetail,
          attendanceTaskDueDate: taskDueDateStr,
          projectId: projectId,
          attendanceFile: fileObject,
        });

        Logger.info("✅ Attendance updated successfully");

        show({
          type: "info",
          variant: "success",
          title: "Attendance Updated",
          message: "Attendance updated successfully.",
          onConfirm: () => navigation.goBack(),
        });
      } else {
        // Create new attendance
        Logger.info("📤 Submitting attendance:", {
          dateTaskReceived: dateTaskReceivedStr,
          taskDueDate: taskDueDateStr,
          startTime: startTimeStr,
          endTime: endTimeStr,
          projectId,
        });

        await createAttendanceUseCase.execute({
          attendanceWorkDate: workDateStr,
          attendanceDateTaskReceived: dateTaskReceivedStr,
          attendanceStartTime: startTimeStr,
          attendanceEndTime: endTimeStr,
          attendanceActivity: activityDetail,
          attendanceTaskDueDate: taskDueDateStr,
          projectId: projectId,
          attendanceFile: fileObject,
        });

        Logger.info("✅ Attendance submitted successfully");

        show({
          type: "info",
          variant: "success",
          title: "Attendance Submitted",
          message:
            "Attendance submitted successfully, waiting for Lead approval.",
          onConfirm: () => navigation.goBack(),
        });
      }
    } catch (error) {
      Logger.error(
        `❌ Failed to ${editMode ? "update" : "submit"} attendance:`,
        error,
      );
      show({
        type: "info",
        variant: "error",
        title: "Failed",
        message:
          error.message ||
          `Failed to ${editMode ? "update" : "submit"} attendance`,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = date => {
    return date.toLocaleDateString("id-ID", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatTime = date => {
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  if (isLoading) {
    return (
      <Screen style={s.container}>
        <View style={s.loadingContainer}>
          <ActivityIndicator size="large" color={theme.primaryBlue} />
          <Text style={s.loadingText}>Loading...</Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen style={s.container}>
      <StatusBar
        barStyle={theme.isDark ? "light-content" : "dark-content"}
        backgroundColor={theme.white}
      />

      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={s.backButton}>
          <Icon name="arrow-left" size={24} color={theme.textMain} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>
          {editMode ? "Edit Attendance" : "New Attendance"}
        </Text>
        <View style={s.headerSpacer} />
      </View>

      <ScrollView style={s.content}>
        {/* Work Date */}
        <View style={s.inputGroup}>
          <Text style={s.label}>
            Work Date <Text style={s.required}>*</Text>
          </Text>
          <Text style={s.helperText}>
            The day you did this work · today or up to {MAX_BACKDATE_DAYS} days
            back, weekends included
          </Text>
          <TouchableOpacity
            style={s.pickerButton}
            onPress={() => setShowWorkDatePicker(true)}>
            <Text style={s.pickerText}>{formatDate(workDate)}</Text>
            <Icon name="calendar-today" size={20} color={theme.textSecondary} />
          </TouchableOpacity>
        </View>

        {showWorkDatePicker && (
          <CustomDatePicker
            visible={showWorkDatePicker}
            date={workDate}
            mode="date"
            maximumDate={new Date()}
            minimumDate={
              savedWorkDate && savedWorkDate < earliestWorkDate()
                ? savedWorkDate
                : earliestWorkDate()
            }
            onConfirm={selectedDate => {
              setWorkDate(selectedDate);
              setShowWorkDatePicker(false);
            }}
            onCancel={() => setShowWorkDatePicker(false)}
          />
        )}

        {/* Date Task Received */}
        <View style={s.inputGroup}>
          <Text style={s.label}>
            Date Task Received <Text style={s.required}>*</Text>
          </Text>
          <Text style={s.helperText}>Not after the work date</Text>
          <TouchableOpacity
            style={s.pickerButton}
            onPress={() => setShowDateTaskReceivedPicker(true)}>
            <Text style={s.pickerText}>{formatDate(dateTaskReceived)}</Text>
            <Icon name="calendar" size={20} color={theme.textSecondary} />
          </TouchableOpacity>
        </View>

        {showDateTaskReceivedPicker && (
          <CustomDatePicker
            visible={showDateTaskReceivedPicker}
            date={dateTaskReceived}
            mode="date"
            maximumDate={workDate}
            onConfirm={selectedDate => {
              setDateTaskReceived(selectedDate);
              setShowDateTaskReceivedPicker(false);
            }}
            onCancel={() => setShowDateTaskReceivedPicker(false)}
          />
        )}

        {/* Start Time */}
        <View style={s.inputGroup}>
          <Text style={s.label}>
            Start Time <Text style={s.required}>*</Text>
          </Text>
          <TouchableOpacity
            style={s.pickerButton}
            onPress={() => setShowStartTimePicker(true)}>
            <Text style={s.pickerText}>{formatTime(startTime)}</Text>
            <Icon name="clock" size={20} color={theme.textSecondary} />
          </TouchableOpacity>
        </View>

        {showStartTimePicker && (
          <CustomDatePicker
            visible={showStartTimePicker}
            date={startTime}
            mode="time"
            onConfirm={selectedTime => {
              setStartTime(selectedTime);
              setShowStartTimePicker(false);
            }}
            onCancel={() => setShowStartTimePicker(false)}
          />
        )}

        {/* End Time */}
        <View style={s.inputGroup}>
          <Text style={s.label}>
            End Time <Text style={s.required}>*</Text>
          </Text>
          <TouchableOpacity
            style={s.pickerButton}
            onPress={() => setShowEndTimePicker(true)}>
            <Text style={s.pickerText}>{formatTime(endTime)}</Text>
            <Icon name="clock" size={20} color={theme.textSecondary} />
          </TouchableOpacity>
        </View>

        {showEndTimePicker && (
          <CustomDatePicker
            visible={showEndTimePicker}
            date={endTime}
            mode="time"
            onConfirm={selectedTime => {
              setEndTime(selectedTime);
              setShowEndTimePicker(false);
            }}
            onCancel={() => setShowEndTimePicker(false)}
          />
        )}

        {/* Activity Detail */}
        <View style={s.inputGroup}>
          <Text style={s.label}>
            Activity Detail <Text style={s.required}>*</Text>
          </Text>
          <TextInput
            style={s.textInput}
            placeholder="Describe your activity..."
            placeholderTextColor={theme.textMuted}
            value={activityDetail}
            onChangeText={setActivityDetail}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Task Due Date */}
        <View style={s.inputGroup}>
          <Text style={s.label}>
            Task Due Date <Text style={s.required}>*</Text>
          </Text>
          <TouchableOpacity
            style={s.pickerButton}
            onPress={() => setShowTaskDueDatePicker(true)}>
            <Text style={s.pickerText}>{formatDate(taskDueDate)}</Text>
            <Icon name="calendar-check" size={20} color={theme.textSecondary} />
          </TouchableOpacity>
        </View>

        {showTaskDueDatePicker && (
          <CustomDatePicker
            visible={showTaskDueDatePicker}
            date={taskDueDate}
            mode="date"
            minimumDate={dateTaskReceived}
            onConfirm={selectedDate => {
              setTaskDueDate(selectedDate);
              setShowTaskDueDatePicker(false);
            }}
            onCancel={() => setShowTaskDueDatePicker(false)}
          />
        )}

        {/* Open Camera Button */}
        <TouchableOpacity style={s.cameraButton} onPress={handleOpenCamera}>
          <Icon name="camera" size={20} color={theme.iconOnPrimary} />
          <Text style={s.cameraButtonText}>
            {photoUri ? "Retake Photo" : "Open Camera"}
          </Text>
        </TouchableOpacity>

        {photoUri && (
          <View style={s.photoPreviewContainer}>
            <Image source={{uri: photoUri}} style={s.photoThumbnail} />

            <View style={s.photoInfo}>
              <Icon name="check-circle" size={16} color={theme.success} />
              <Text style={s.photoText}>Photo captured successfully</Text>
            </View>
            <TouchableOpacity
              style={s.removePhotoButton}
              onPress={() => {
                setPhotoUri(null);
                Logger.info("🗑️ Photo removed");
              }}>
              <Icon name="close-circle" size={20} color={theme.error} />
            </TouchableOpacity>
          </View>
        )}

        {/* Submit Button */}
        <TouchableOpacity
          style={[s.submitButton, isSubmitting && s.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={isSubmitting}>
          {isSubmitting ? (
            <ActivityIndicator color={theme.iconOnPrimary} />
          ) : (
            <Text style={s.submitButtonText}>
              {editMode ? "Update" : "Submit"}
            </Text>
          )}
        </TouchableOpacity>

        <View style={s.formFooterSpacer} />
      </ScrollView>

      <ConfirmModal {...dialogProps} />
    </Screen>
  );
};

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
    headerSpacer: {
      width: 44,
    },
    headerTitle: {
      ...surface.headerTitle(theme),
    },
    content: {
      ...surface.content(),
      flex: 1,
      paddingHorizontal: SPACING.lg,
      paddingTop: SPACING.lg,
    },
    formFooterSpacer: {
      height: SPACING.xxl,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
    },
    loadingText: {
      marginTop: SPACING.md,
      fontSize: TYPOGRAPHY.fontSize.md,
      color: theme.textSecondary,
    },
    inputGroup: {
      marginBottom: SPACING.lg,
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
    helperText: {
      fontSize: TYPOGRAPHY.fontSize.sm,
      color: theme.textSecondary,
      marginBottom: SPACING.xs,
      fontStyle: "italic",
    },
    pickerButton: {
      minHeight: 48,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      backgroundColor: theme.white,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: RADIUS.md,
      paddingHorizontal: SPACING.md,
      paddingVertical: SPACING.sm,
    },
    pickerText: {
      fontSize: TYPOGRAPHY.fontSize.md,
      color: theme.textMain,
    },
    pickerPlaceholder: {
      fontSize: TYPOGRAPHY.fontSize.md,
      color: theme.textMuted,
    },
    textInput: {
      backgroundColor: theme.white,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: RADIUS.md,
      paddingHorizontal: SPACING.md,
      paddingVertical: SPACING.md,
      fontSize: TYPOGRAPHY.fontSize.md,
      color: theme.textMain,
      minHeight: 100,
      textAlignVertical: "top",
    },
    cameraButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.primaryBlue,
      borderRadius: RADIUS.md,
      paddingVertical: SPACING.md,
      marginTop: SPACING.md,
      gap: SPACING.sm,
    },
    cameraButtonText: {
      fontSize: TYPOGRAPHY.fontSize.md,
      fontWeight: TYPOGRAPHY.fontWeight.semibold,
      color: theme.iconOnPrimary,
    },
    photoPreviewContainer: {
      marginTop: SPACING.md,
      backgroundColor: theme.white,
      borderRadius: RADIUS.lg,
      padding: SPACING.md,
      flexDirection: "row",
      alignItems: "center",
      borderWidth: 1,
      borderColor: theme.success,
    },
    photoThumbnail: {
      width: 60,
      height: 60,
      borderRadius: RADIUS.sm,
      marginRight: SPACING.md,
    },
    photoInfo: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.sm,
    },
    photoText: {
      fontSize: TYPOGRAPHY.fontSize.sm,
      color: theme.success,
    },
    removePhotoButton: {
      padding: SPACING.xs,
    },
    submitButton: {
      backgroundColor: theme.primaryBlue,
      borderRadius: RADIUS.md,
      alignItems: "center",
      marginTop: SPACING.xl,
      minHeight: 52,
      justifyContent: "center",
      paddingHorizontal: SPACING.md,
    },
    submitButtonDisabled: {
      opacity: 0.6,
    },
    submitButtonText: {
      ...TYPOGRAPHY.headline,
      color: theme.onPrimary,
    },
  });

export default AttendanceFormScreen;
