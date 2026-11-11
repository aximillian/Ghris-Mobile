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
import {API_CONFIG} from "../../../shared/constants/ApiConstants";
import Snackbar from "../../components/common/Snackbar";
import {useSnackbar} from "../../hooks/useSnackbar";
import {usePhotoStamp} from "../../hooks/usePhotoStamp";
import {useDialog} from "../../hooks/useDialog";
import {useCameraPermission} from "../../hooks/useCameraPermission";

import {surface} from "../../theme/commonStyles";
const logger = Logger;

// Format number with thousand separators (dots) - dipakai juga untuk prefill edit mode.
function formatAmount(text) {
  const cleanText = String(text).replace(/\D/g, "");
  if (!cleanText) {
    return "";
  }
  return cleanText.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

// Path existing dari backend relatif (mis. "/reimbursement/xxx.jpg") — sudah
// public/tanpa auth (lihat generateAttendanceReport dkk. di app.js).
function getExistingImageUrl(path) {
  if (!path) {
    return null;
  }
  return path.startsWith("http") ? path : `${API_CONFIG.baseUrl}${path}`;
}

export const ReimbursementFormScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => styles(theme), [theme]);
  const navigation = useNavigation();
  const route = useRoute();
  const snackbar = useSnackbar();
  const {dialogProps, show} = useDialog();
  const ensureCamera = useCameraPermission(show);
  const stampPhoto = usePhotoStamp();

  // Kalau dibuka dari tombol Edit di ReimbursementDetailScreen, param ini
  // berisi reimbursement (hasil mapReimbursement) yang sedang diedit.
  const editingReimbursement = route.params?.reimbursement;
  const isEditMode = !!editingReimbursement;

  const [types, setTypes] = useState([]);
  const [details, setDetails] = useState(
    isEditMode
      ? editingReimbursement.details.map((detail, index) => ({
          id: String(index + 1),
          typeId: detail.reimbursesTypeId,
          typeName: detail.reimbursesTypeName || "",
          amount: formatAmount(String(detail.reimbursesAmount)),
          note: detail.reimbursesNote || "",
          existingPath: detail.reimbursesPath || null,
          photo: null,
        }))
      : [
          {
            id: "1",
            typeId: "",
            typeName: "",
            amount: "",
            note: "",
            photo: null,
          },
        ],
  );
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showTypeModal, setShowTypeModal] = useState(false);
  const [selectedDetailId, setSelectedDetailId] = useState("");

  const getReimbursementTypesUseCase = useMemo(
    () => diContainer.resolve("GetReimbursementTypesUseCase"),
    [],
  );
  const createReimbursementUseCase = useMemo(
    () => diContainer.resolve("CreateReimbursementUseCase"),
    [],
  );
  const updateReimbursementUseCase = useMemo(
    () => diContainer.resolve("UpdateReimbursementUseCase"),
    [],
  );

  const loadTypes = useCallback(async () => {
    try {
      logger.info("ReimbursementFormScreen: Loading reimbursement types");
      const result = await getReimbursementTypesUseCase.execute(true);
      setTypes(result);
      logger.info("ReimbursementFormScreen: Types loaded", result);
    } catch (error) {
      logger.error("ReimbursementFormScreen: Error loading types", error);
      snackbar.showError("Failed to load reimbursement types");
    } finally {
      setIsLoading(false);
    }
  }, [getReimbursementTypesUseCase, snackbar]);

  useEffect(() => {
    loadTypes();
  }, [loadTypes]);

  const addDetail = () => {
    const newId = (details.length + 1).toString();
    setDetails([
      ...details,
      {id: newId, typeId: "", typeName: "", amount: "", note: "", photo: null},
    ]);
  };

  const removeDetail = id => {
    if (details.length === 1) {
      snackbar.showWarning("At least one detail is required");
      return;
    }
    setDetails(details.filter(detail => detail.id !== id));
  };

  const updateDetail = (id, field, value) => {
    // Format amount field with thousand separators
    const formattedValue = field === "amount" ? formatAmount(value) : value;

    setDetails(
      details.map(detail =>
        detail.id === id ? {...detail, [field]: formattedValue} : detail,
      ),
    );
  };

  const selectType = detailId => {
    setSelectedDetailId(detailId);
    setShowTypeModal(true);
  };

  const handleTypeSelect = type => {
    setDetails(
      details.map(detail =>
        detail.id === selectedDetailId
          ? {...detail, typeId: type.id || "", typeName: type.name}
          : detail,
      ),
    );
    setShowTypeModal(false);
  };

  // Foto sekarang melekat langsung ke 1 detail spesifik (bukan daftar global
  // terpisah) — jadi tidak ada lagi tebak-tebakan urutan "foto ke-N ini punya
  // detail yang mana".
  // Updater fungsional: foto kamera diset setelah proses stempel (async), jadi
  // jangan pakai `details` dari closure yang mungkin sudah basi.
  const setPhotoForDetail = (detailId, asset) => {
    setDetails(prev =>
      prev.map(detail =>
        detail.id === detailId ? {...detail, photo: asset} : detail,
      ),
    );
  };

  const handleTakePhotoForDetail = async detailId => {
    if (!(await ensureCamera("foto nota reimbursement"))) {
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
          logger.info("ReimbursementFormScreen: User cancelled camera");
        } else if (response.errorCode) {
          logger.error(
            "ReimbursementFormScreen: Camera error",
            response.errorMessage,
          );
          snackbar.showError("Failed to take photo");
        } else if (response.assets && response.assets.length > 0) {
          try {
            const stamped = await stampPhoto(response.assets[0]);
            setPhotoForDetail(detailId, stamped);
            logger.info("ReimbursementFormScreen: Photo taken", {detailId});
          } catch (error) {
            logger.error("ReimbursementFormScreen: Photo stamp error", error);
            snackbar.showError(error.message);
          }
        }
      },
    );
  };

  const handleChooseFromGalleryForDetail = detailId => {
    launchImageLibrary(
      {
        mediaType: "photo",
        quality: 0.8,
        selectionLimit: 1,
      },
      response => {
        if (response.didCancel) {
          logger.info("ReimbursementFormScreen: User cancelled gallery");
        } else if (response.errorCode) {
          logger.error(
            "ReimbursementFormScreen: Gallery error",
            response.errorMessage,
          );
          snackbar.showError("Failed to choose photo");
        } else if (response.assets && response.assets.length > 0) {
          setPhotoForDetail(detailId, response.assets[0]);
          logger.info("ReimbursementFormScreen: Photo selected", {detailId});
        }
      },
    );
  };

  const removePhotoForDetail = detailId => {
    setPhotoForDetail(detailId, null);
  };

  const validateForm = () => {
    logger.info("ReimbursementFormScreen: Validating form", {
      detailsCount: details.length,
    });

    for (let i = 0; i < details.length; i++) {
      const detail = details[i];
      const label = detail.typeName || `Detail ${i + 1}`;

      if (!detail.typeId) {
        snackbar.showError(`Please select type for detail: ${label}`);
        return false;
      }
      // Remove dots before validating amount
      const cleanAmount = detail.amount.replace(/\./g, "");
      if (!cleanAmount || parseFloat(cleanAmount) <= 0) {
        snackbar.showError("Please enter valid amount for all details");
        return false;
      }
      if (!detail.note.trim()) {
        snackbar.showError("Please enter note for all details");
        return false;
      }
      // 1 foto nota = 1 item — melekat langsung ke detail ini, jadi tidak
      // mungkin salah pasang ke item lain. Item yang sudah punya foto lama
      // (existingPath, edit mode) tidak wajib foto baru.
      if (!detail.existingPath && !detail.photo) {
        snackbar.showError(`Please attach a receipt photo for: ${label}`);
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setIsSubmitting(true);

      if (isEditMode) {
        logger.info("ReimbursementFormScreen: Updating reimbursement", {
          id: editingReimbursement.id,
        });

        const detailsData = details.map(detail => ({
          reimbursesTypeId: detail.typeId,
          reimbursesAmount: parseFloat(detail.amount.replace(/\./g, "")),
          reimbursesNote: detail.note,
          reimbursesPath: detail.existingPath || null,
        }));
        // Backend memasangkan file baru secara berurutan HANYA ke detail yang
        // belum punya existingPath — urutan di sini harus mengikuti urutan
        // `details` di atas (bukan urutan foto diambil) supaya tetap sinkron.
        const filesToUpload = details
          .filter(detail => !detail.existingPath)
          .map(detail => detail.photo);

        await updateReimbursementUseCase.execute({
          id: editingReimbursement.id,
          details: detailsData,
          reimbursementFiles: filesToUpload,
        });

        snackbar.showSuccess("Reimbursement updated successfully");
      } else {
        logger.info("ReimbursementFormScreen: Submitting reimbursement");

        const detailsData = details.map(detail => ({
          reimbursesTypeId: detail.typeId,
          // Remove dots (thousand separators) before parsing
          reimbursesAmount: parseFloat(detail.amount.replace(/\./g, "")),
          reimbursesNote: detail.note,
        }));
        // Setiap detail sudah wajib punya foto sendiri (divalidasi di
        // validateForm), jadi urutannya otomatis 1:1 dengan detailsData.
        const filesToUpload = details.map(detail => detail.photo);

        const request = {
          details: detailsData,
          reimbursementFiles: filesToUpload,
        };

        await createReimbursementUseCase.execute(request);

        snackbar.showSuccess("Reimbursement created successfully");
      }

      setTimeout(() => {
        navigation.goBack();
      }, 1500);
    } catch (error) {
      logger.error(
        "ReimbursementFormScreen: Error submitting reimbursement",
        error,
      );
      snackbar.showError(
        error.message ||
          `Failed to ${isEditMode ? "update" : "create"} reimbursement`,
      );
    } finally {
      setIsSubmitting(false);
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
            <Text style={s.modalTitle}>Select Type</Text>
            <TouchableOpacity onPress={() => setShowTypeModal(false)}>
              <Icon name="close" size={24} color={theme.textMain} />
            </TouchableOpacity>
          </View>
          <ScrollView style={s.modalList}>
            {types.map(type => (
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

  if (isLoading) {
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
            {isEditMode ? "Edit Reimbursement" : "New Reimbursement"}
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
          {isEditMode ? "Edit Reimbursement" : "New Reimbursement"}
        </Text>
        <View style={s.headerSpacer} />
      </View>

      <ScrollView style={s.content}>
        {/* Details Section */}
        <View style={s.section}>
          <View style={s.sectionHeader}>
            <Text style={s.sectionTitle}>Reimbursement Details</Text>
            <TouchableOpacity onPress={addDetail} style={s.addButton}>
              <Icon name="plus" size={20} color={theme.primaryBlue} />
              <Text style={s.addButtonText}>Add</Text>
            </TouchableOpacity>
          </View>

          {details.map((detail, index) => (
            <View key={detail.id} style={s.detailCard}>
              <View style={s.detailHeader}>
                <Text style={s.detailNumber}>Detail {index + 1}</Text>
                {details.length > 1 && (
                  <TouchableOpacity onPress={() => removeDetail(detail.id)}>
                    <Icon
                      name="trash-can-outline"
                      size={20}
                      color={theme.error}
                    />
                  </TouchableOpacity>
                )}
              </View>

              {/* Type Selection */}
              <TouchableOpacity
                style={s.typeSelector}
                onPress={() => selectType(detail.id)}>
                <Text style={s.label}>
                  Type <Text style={s.required}>*</Text>
                </Text>
                <View style={s.typeSelectorContent}>
                  <Text
                    style={detail.typeName ? s.typeText : s.typePlaceholder}>
                    {detail.typeName || "Select type"}
                  </Text>
                  <Icon
                    name="chevron-down"
                    size={20}
                    color={theme.textSecondary}
                  />
                </View>
              </TouchableOpacity>

              {/* Amount Input */}
              <View style={s.inputGroup}>
                <Text style={s.label}>
                  Amount <Text style={s.required}>*</Text>
                </Text>
                <TextInput
                  style={s.input}
                  placeholder="Enter amount"
                  placeholderTextColor={theme.textMuted}
                  value={detail.amount}
                  onChangeText={text => updateDetail(detail.id, "amount", text)}
                  keyboardType="numeric"
                />
              </View>

              {/* Note Input */}
              <View style={s.inputGroup}>
                <Text style={s.label}>
                  Note <Text style={s.required}>*</Text>
                </Text>
                <TextInput
                  style={[s.input, s.textArea]}
                  placeholder="Enter note"
                  placeholderTextColor={theme.textMuted}
                  value={detail.note}
                  onChangeText={text => updateDetail(detail.id, "note", text)}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                />
              </View>

              {/* Receipt Photo: melekat langsung ke detail ini, bukan daftar global */}
              <View style={s.inputGroup}>
                <Text style={s.label}>
                  Receipt Photo{" "}
                  {!detail.existingPath && <Text style={s.required}>*</Text>}
                </Text>

                {detail.existingPath ? (
                  <View style={s.imageContainer}>
                    <Image
                      source={{uri: getExistingImageUrl(detail.existingPath)}}
                      style={s.imagePreview}
                    />
                    <View style={s.existingPhotoBadge}>
                      <Text style={s.existingPhotoBadgeText}>Existing</Text>
                    </View>
                  </View>
                ) : detail.photo ? (
                  <View style={s.imageContainer}>
                    <Image
                      source={{uri: detail.photo.uri}}
                      style={s.imagePreview}
                    />
                    <TouchableOpacity
                      style={s.removeImageButton}
                      onPress={() => removePhotoForDetail(detail.id)}>
                      <Icon name="close-circle" size={24} color={theme.error} />
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View style={s.imageActions}>
                    <TouchableOpacity
                      style={s.imageButton}
                      onPress={() => handleTakePhotoForDetail(detail.id)}>
                      <Icon name="camera" size={24} color={theme.primaryBlue} />
                      <Text style={s.imageButtonText}>Camera</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={s.imageButton}
                      onPress={() =>
                        handleChooseFromGalleryForDetail(detail.id)
                      }>
                      <Icon name="image" size={24} color={theme.primaryBlue} />
                      <Text style={s.imageButtonText}>Gallery</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            </View>
          ))}
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[s.submitButton, isSubmitting && s.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={isSubmitting}>
          {isSubmitting ? (
            <ActivityIndicator color={theme.iconOnPrimary} />
          ) : (
            <Text style={s.submitButtonText}>
              {isEditMode ? "Update Reimbursement" : "Submit Reimbursement"}
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>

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
    centerContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
    },
    loadingText: {
      ...TYPOGRAPHY.body,
      color: theme.textSecondary,
      marginTop: SPACING.md,
    },
    content: {
      ...surface.content(),
      flex: 1,
    },
    section: {
      padding: SPACING.md,
    },
    sectionHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: SPACING.md,
    },
    sectionTitle: {
      ...TYPOGRAPHY.headline,
      color: theme.textMain,
    },
    addButton: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
    },
    addButtonText: {
      ...TYPOGRAPHY.body,
      color: theme.primaryBlue,
      fontWeight: "500",
    },
    detailCard: {
      backgroundColor: theme.white,
      borderRadius: RADIUS.lg,
      padding: SPACING.md,
      marginBottom: SPACING.md,
    },
    detailHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: SPACING.sm,
    },
    detailNumber: {
      ...TYPOGRAPHY.body,
      color: theme.textMain,
      fontWeight: "600",
    },
    inputGroup: {
      marginBottom: SPACING.md,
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
    input: {
      minHeight: 48,
      backgroundColor: theme.white,
      borderRadius: RADIUS.md,
      paddingHorizontal: SPACING.md,
      paddingVertical: SPACING.sm,
      ...TYPOGRAPHY.body,
      color: theme.textMain,
      borderWidth: 1,
      borderColor: theme.border,
    },
    textArea: {
      height: 80,
      paddingTop: SPACING.sm,
    },
    typeSelector: {
      marginBottom: SPACING.md,
    },
    typeSelectorContent: {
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
      ...TYPOGRAPHY.body,
      color: theme.textMain,
    },
    typePlaceholder: {
      ...TYPOGRAPHY.body,
      color: theme.textMuted,
    },
    imageActions: {
      flexDirection: "row",
      gap: SPACING.md,
      marginBottom: SPACING.md,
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
      ...TYPOGRAPHY.body,
      color: theme.primaryBlue,
      fontWeight: "500",
    },
    imagesGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: SPACING.sm,
    },
    imageContainer: {
      position: "relative",
      width: 100,
      height: 100,
    },
    imagePreview: {
      width: "100%",
      height: "100%",
      borderRadius: RADIUS.lg,
    },
    removeImageButton: {
      position: "absolute",
      top: -8,
      right: -8,
      backgroundColor: theme.white,
      borderRadius: RADIUS.full,
    },
    existingPhotoBadge: {
      position: "absolute",
      bottom: 4,
      left: 4,
      backgroundColor: theme.overlay,
      borderRadius: RADIUS.full,
      paddingHorizontal: 6,
      paddingVertical: 2,
    },
    existingPhotoBadgeText: {
      fontSize: TYPOGRAPHY.fontSize.xxs,
      fontWeight: "600",
      color: theme.iconOnPrimary,
    },
    submitButton: {
      backgroundColor: theme.primaryBlue,
      borderRadius: RADIUS.md,
      margin: SPACING.md,
      alignItems: "center",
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

export default ReimbursementFormScreen;
