import React, {useCallback, useEffect, useMemo, useState} from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Image,
} from "react-native";
import AppModal from "../../components/common/AppModal";
import ConfirmModal from "../../components/common/ConfirmModal";
import Screen from "../../components/common/Screen";
import {useNavigation, useRoute} from "@react-navigation/native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {launchCamera, launchImageLibrary} from "react-native-image-picker";
import {diContainer} from "../../../di/container";
import {Logger} from "../../../infrastructure/logger/Logger";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING, RADIUS} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";
import {MultiDatePicker} from "../../components/common/MultiDatePicker";
import Snackbar from "../../components/common/Snackbar";
import {useSnackbar} from "../../hooks/useSnackbar";
import {usePhotoStamp} from "../../hooks/usePhotoStamp";
import {useDialog} from "../../hooks/useDialog";
import {useCameraPermission} from "../../hooks/useCameraPermission";

import {surface} from "../../theme/commonStyles";
const logger = Logger;

export const LeaveFormScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => styles(theme), [theme]);
  const navigation = useNavigation();
  const route = useRoute();
  const snackbar = useSnackbar();
  const {dialogProps, show} = useDialog();
  const ensureCamera = useCameraPermission(show);
  const stampPhoto = usePhotoStamp();

  // Kalau dibuka dari tombol Edit di LeaveDetailScreen, param ini berisi
  // leave request (hasil mapLeaveRequest) yang sedang diedit.
  const editingRequest = route.params?.leaveRequest;
  const isEditMode = !!editingRequest;

  const [leaveTypes, setLeaveTypes] = useState([]);
  const [selectedLeaveType, setSelectedLeaveType] = useState(
    editingRequest?.leaveTypeId || "",
  );
  const [selectedLeaveTypeName, setSelectedLeaveTypeName] = useState(
    editingRequest?.leaveTypeName || "",
  );
  const [showTypeModal, setShowTypeModal] = useState(false);
  const [selectedDates, setSelectedDates] = useState(
    editingRequest?.days || [],
  ); // array 'YYYY-MM-DD'
  const [reason, setReason] = useState(
    editingRequest?.leaveRequestReason || "",
  );
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingTypes, setIsLoadingTypes] = useState(true);

  const [showDatePicker, setShowDatePicker] = useState(false);

  const getLeaveTypesUseCase = useMemo(
    () => diContainer.resolve("GetLeaveTypesUseCase"),
    [],
  );
  const createLeaveRequestUseCase = useMemo(
    () => diContainer.resolve("CreateLeaveRequestUseCase"),
    [],
  );
  const updateLeaveRequestUseCase = useMemo(
    () => diContainer.resolve("UpdateLeaveRequestUseCase"),
    [],
  );

  const loadLeaveTypes = useCallback(async () => {
    try {
      logger.info("LeaveFormScreen: Loading leave types");
      const types = await getLeaveTypesUseCase.execute(true);
      setLeaveTypes(types);
      logger.info("LeaveFormScreen: Leave types loaded", types);
    } catch (error) {
      logger.error("LeaveFormScreen: Error loading leave types", error);
      snackbar.showError("Failed to load leave types");
    } finally {
      setIsLoadingTypes(false);
    }
  }, [getLeaveTypesUseCase, snackbar]);

  useEffect(() => {
    loadLeaveTypes();
  }, [loadLeaveTypes]);

  const handleTypeSelect = type => {
    setSelectedLeaveType(type.id);
    setSelectedLeaveTypeName(type.name);
    setShowTypeModal(false);
  };

  const handleTakePhoto = async () => {
    if (!(await ensureCamera("foto lampiran cuti"))) {
      return;
    }

    launchCamera(
      {
        mediaType: "photo",
        quality: 0.8,
        saveToPhotos: false,
      },
      async response => {
        if (response.didCancel) {
          logger.info("LeaveFormScreen: User cancelled camera");
        } else if (response.errorCode) {
          logger.error("LeaveFormScreen: Camera error", response.errorMessage);
          snackbar.showError("Failed to take photo");
        } else if (response.assets && response.assets.length > 0) {
          try {
            const stamped = await stampPhoto(response.assets[0]);
            setSelectedPhoto(stamped);
            logger.info("LeaveFormScreen: Photo taken", stamped);
          } catch (error) {
            logger.error("LeaveFormScreen: Photo stamp error", error);
            snackbar.showError(error.message);
          }
        }
      },
    );
  };

  const handleChooseFromGallery = () => {
    launchImageLibrary(
      {
        mediaType: "photo",
        quality: 0.8,
      },
      response => {
        if (response.didCancel) {
          logger.info("LeaveFormScreen: User cancelled gallery");
        } else if (response.errorCode) {
          logger.error("LeaveFormScreen: Gallery error", response.errorMessage);
          snackbar.showError("Failed to choose photo");
        } else if (response.assets && response.assets.length > 0) {
          setSelectedPhoto(response.assets[0]);
          logger.info("LeaveFormScreen: Photo selected", response.assets[0]);
        }
      },
    );
  };

  const handleRemovePhoto = () => {
    setSelectedPhoto(null);
  };

  // item berupa 'YYYY-MM-DD' -> 'DD/MM/YYYY' untuk ditampilkan.
  const formatDateForDisplay = isoDate => {
    const [year, month, day] = isoDate.split("-");
    return `${day}/${month}/${year}`;
  };

  const validateForm = () => {
    if (!selectedLeaveType) {
      snackbar.showError("Please select a leave type");
      return false;
    }

    if (selectedDates.length === 0) {
      snackbar.showError("Please select at least one leave date");
      return false;
    }

    if (!reason.trim()) {
      snackbar.showError("Please enter a reason");
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    try {
      if (isEditMode) {
        logger.info("LeaveFormScreen: Updating leave request", {
          id: editingRequest.id,
        });

        await updateLeaveRequestUseCase.execute({
          id: editingRequest.id,
          leaveTypeId: selectedLeaveType,
          days: selectedDates,
          leaveRequestReason: reason,
        });

        snackbar.showSuccess("Leave request updated successfully");
      } else {
        logger.info("LeaveFormScreen: Submitting leave request");

        let fileObject = null;
        if (selectedPhoto) {
          fileObject = {
            uri: selectedPhoto.uri,
            type: selectedPhoto.type,
            name: selectedPhoto.fileName || "leave_attachment.jpg",
          };
        }

        const request = {
          leaveTypeId: selectedLeaveType,
          days: selectedDates,
          leaveRequestReason: reason,
          leaveFile: fileObject,
        };

        logger.info("LeaveFormScreen: Request data", request);

        await createLeaveRequestUseCase.execute(request);

        snackbar.showSuccess("Leave request submitted successfully");
      }

      setTimeout(() => {
        navigation.goBack();
      }, 1500);
    } catch (error) {
      logger.error("LeaveFormScreen: Error submitting leave request", error);
      snackbar.showError(error.message || "Failed to submit leave request");
    } finally {
      setIsLoading(false);
    }
  };

  const renderTypeModal = () => (
    <AppModal
      visible={showTypeModal}
      transparent
      animationType="slide"
      onRequestClose={() => setShowTypeModal(false)}>
      <View style={s.modalOverlay}>
        <View style={s.modalContent}>
          <View style={s.modalHeader}>
            <Text style={s.modalTitle}>Select Leave Type</Text>
            <TouchableOpacity onPress={() => setShowTypeModal(false)}>
              <Icon name="close" size={24} color={theme.textMain} />
            </TouchableOpacity>
          </View>
          <ScrollView style={s.modalList}>
            {leaveTypes.map(type => (
              <TouchableOpacity
                key={type.id}
                style={s.modalItem}
                onPress={() => handleTypeSelect(type)}>
                <Text style={s.modalItemText}>{type.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </AppModal>
  );

  if (isLoadingTypes) {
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
            {isEditMode ? "Edit Leave Request" : "New Leave Request"}
          </Text>
          <View style={s.headerSpacer} />
        </View>

        <View style={s.centerContainer}>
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
          {isEditMode ? "Edit Leave Request" : "New Leave Request"}
        </Text>
        <View style={s.headerSpacer} />
      </View>

      <ScrollView style={s.content}>
        <View style={s.form}>
          {/* Leave Type Dropdown */}
          <View style={s.fieldContainer}>
            <Text style={s.label}>
              Leave Type <Text style={s.required}>*</Text>
            </Text>
            <TouchableOpacity
              style={s.typeSelector}
              onPress={() => setShowTypeModal(true)}>
              <Text
                style={selectedLeaveTypeName ? s.typeText : s.typePlaceholder}>
                {selectedLeaveTypeName || "Select leave type"}
              </Text>
              <Icon name="chevron-down" size={20} color={theme.textSecondary} />
            </TouchableOpacity>
          </View>

          {/* Leave Dates (multi-select) */}
          <View style={s.fieldContainer}>
            <Text style={s.label}>
              Leave Dates <Text style={s.required}>*</Text>
            </Text>
            <TouchableOpacity
              style={s.dateButton}
              onPress={() => setShowDatePicker(true)}>
              <Icon name="calendar" size={20} color={theme.primaryBlue} />
              <Text style={s.dateButtonText}>
                {selectedDates.length > 0
                  ? `${selectedDates.length} day(s) selected`
                  : "Select leave date(s)"}
              </Text>
            </TouchableOpacity>

            {selectedDates.length > 0 && (
              <View style={s.dateChipContainer}>
                {selectedDates.map(d => (
                  <View key={d} style={s.dateChip}>
                    <Text style={s.dateChipText}>
                      {formatDateForDisplay(d)}
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Reason */}
          <View style={s.fieldContainer}>
            <Text style={s.label}>
              Reason <Text style={s.required}>*</Text>
            </Text>
            <TextInput
              style={s.textArea}
              placeholder="Enter reason for leave"
              placeholderTextColor={theme.textMuted}
              value={reason}
              onChangeText={setReason}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>

          {/* Photo Attachment (tidak bisa diganti saat edit - backend belum mendukungnya) */}
          {!isEditMode && (
            <View style={s.fieldContainer}>
              <Text style={s.label}>Attachment (Optional)</Text>

              {!selectedPhoto && (
                <View style={s.imageActions}>
                  <TouchableOpacity
                    style={s.imageButton}
                    onPress={handleTakePhoto}>
                    <Icon name="camera" size={24} color={theme.primaryBlue} />
                    <Text style={s.imageButtonText}>Camera</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={s.imageButton}
                    onPress={handleChooseFromGallery}>
                    <Icon name="image" size={24} color={theme.primaryBlue} />
                    <Text style={s.imageButtonText}>Gallery</Text>
                  </TouchableOpacity>
                </View>
              )}

              {selectedPhoto && (
                <View style={s.photoPreviewContainer}>
                  <Image
                    source={{uri: selectedPhoto.uri}}
                    style={s.photoPreview}
                  />

                  <TouchableOpacity
                    style={s.removePhotoButton}
                    onPress={handleRemovePhoto}>
                    <Icon name="close-circle" size={24} color={theme.error} />
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}

          {/* Submit Button */}
          <TouchableOpacity
            style={[s.submitButton, isLoading && s.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={isLoading}>
            {isLoading ? (
              <ActivityIndicator color={theme.iconOnPrimary} />
            ) : (
              <>
                <Icon name="send" size={20} color={theme.iconOnPrimary} />
                <Text style={s.submitButtonText}>
                  {isEditMode ? "Update Request" : "Submit Request"}
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Date Picker (multi-select) */}
      <MultiDatePicker
        visible={showDatePicker}
        selectedDates={selectedDates}
        // §3.5: boleh mundur maksimal 7 hari (cuti sakit/mendadak).
        minimumDate={new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)}
        onConfirm={dates => {
          setSelectedDates(dates);
          setShowDatePicker(false);
        }}
        onCancel={() => setShowDatePicker(false)}
      />

      {renderTypeModal()}

      <Snackbar {...snackbar} />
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
    },
    centerContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: theme.background,
    },
    loadingText: {
      marginTop: SPACING.md,
      fontSize: TYPOGRAPHY.body.fontSize,
      color: theme.textSecondary,
    },
    form: {
      padding: SPACING.lg,
    },
    fieldContainer: {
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
    typeSelector: {
      minHeight: 48,
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      backgroundColor: theme.white,
      borderRadius: RADIUS.md,
      paddingHorizontal: SPACING.md,
      paddingVertical: SPACING.sm,
      borderWidth: 1,
      borderColor: theme.border,
    },
    typeText: {
      fontSize: TYPOGRAPHY.body.fontSize,
      color: theme.text,
    },
    typePlaceholder: {
      fontSize: TYPOGRAPHY.body.fontSize,
      color: theme.textMuted,
    },
    dateButton: {
      minHeight: 48,
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.white,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: RADIUS.md,
      padding: SPACING.md,
      gap: SPACING.sm,
    },
    dateButtonText: {
      flex: 1,
      fontSize: TYPOGRAPHY.body.fontSize,
      color: theme.text,
    },
    dateChipContainer: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: SPACING.xs,
      marginTop: SPACING.sm,
    },
    dateChip: {
      backgroundColor: theme.lightBlue,
      borderRadius: RADIUS.full,
      paddingHorizontal: SPACING.sm,
      paddingVertical: SPACING.xs / 2,
    },
    dateChipText: {
      fontSize: TYPOGRAPHY.fontSize.sm,
      color: theme.primaryBlue,
      fontWeight: "500",
    },
    textArea: {
      backgroundColor: theme.white,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: RADIUS.md,
      padding: SPACING.md,
      fontSize: TYPOGRAPHY.body.fontSize,
      color: theme.text,
      minHeight: 100,
    },
    imageActions: {
      flexDirection: "row",
      gap: SPACING.md,
    },
    imageButton: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: SPACING.xs,
      backgroundColor: theme.white,
      borderRadius: RADIUS.md,
      paddingVertical: SPACING.md,
      borderWidth: 1,
      borderColor: theme.primaryBlue,
    },
    imageButtonText: {
      fontSize: TYPOGRAPHY.body.fontSize,
      color: theme.primaryBlue,
      fontWeight: "500",
    },
    photoButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.white,
      borderWidth: 1,
      borderColor: theme.borderColor,
      borderRadius: RADIUS.md,
      padding: SPACING.lg,
      gap: SPACING.sm,
    },
    photoButtonText: {
      fontSize: TYPOGRAPHY.body.fontSize,
      color: theme.primaryBlue,
      fontWeight: "500",
    },
    photoPreviewContainer: {
      position: "relative",
      alignSelf: "flex-start",
    },
    photoPreview: {
      width: 100,
      height: 100,
      borderRadius: RADIUS.lg,
      borderWidth: 2,
      borderColor: theme.success,
    },
    removePhotoButton: {
      position: "absolute",
      top: -8,
      right: -8,
      backgroundColor: theme.white,
      borderRadius: RADIUS.full,
    },
    submitButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.primaryBlue,
      borderRadius: RADIUS.md,
      marginTop: SPACING.md,
      gap: SPACING.sm,
      minHeight: 52,
      paddingHorizontal: SPACING.md,
    },
    submitButtonDisabled: {
      opacity: 0.6,
    },
    submitButtonText: {
      ...TYPOGRAPHY.headline,
      color: theme.onPrimary,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: theme.overlay,
      justifyContent: "flex-end",
    },
    modalContent: {
      backgroundColor: theme.white,
      borderTopLeftRadius: RADIUS.xl,
      borderTopRightRadius: RADIUS.xl,
      maxHeight: "50%",
    },
    modalHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      padding: SPACING.md,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    modalTitle: {
      ...TYPOGRAPHY.h3,
      color: theme.textMain,
      fontWeight: "600",
    },
    modalList: {
      maxHeight: 280,
    },
    modalItem: {
      paddingVertical: SPACING.md,
      paddingHorizontal: SPACING.md,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    modalItemText: {
      ...TYPOGRAPHY.body,
      color: theme.textMain,
    },
  });

export default LeaveFormScreen;
