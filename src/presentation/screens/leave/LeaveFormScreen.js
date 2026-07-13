import React, {useState, useEffect, useMemo} from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Image,
  PermissionsAndroid,
  Platform,
  Modal,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {launchCamera, launchImageLibrary} from 'react-native-image-picker';
import {diContainer} from '../../../di/container';
import {Logger} from '../../../infrastructure/logger/Logger';
import {useAppTheme} from '../../theme/useAppTheme';
import {SPACING} from '../../theme/spacing';
import {TYPOGRAPHY} from '../../theme/typography';
import {CustomDatePicker} from '../../components/common/CustomDatePicker';
import Snackbar from '../../components/common/Snackbar';
import {useSnackbar} from '../../hooks/useSnackbar';

const logger = Logger;

export const LeaveFormScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => styles(theme), [theme]);
  const navigation = useNavigation();
  const snackbar = useSnackbar();

  const [leaveTypes, setLeaveTypes] = useState([]);
  const [selectedLeaveType, setSelectedLeaveType] = useState('');
  const [selectedLeaveTypeName, setSelectedLeaveTypeName] = useState('');
  const [showTypeModal, setShowTypeModal] = useState(false);
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [reason, setReason] = useState('');
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingTypes, setIsLoadingTypes] = useState(true);

  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);

  const getLeaveTypesUseCase = useMemo(
    () => diContainer.resolve('GetLeaveTypesUseCase'),
    [],
  );
  const createLeaveRequestUseCase = useMemo(
    () => diContainer.resolve('CreateLeaveRequestUseCase'),
    [],
  );

  useEffect(() => {
    loadLeaveTypes();
  }, []);

  const loadLeaveTypes = async () => {
    try {
      logger.info('LeaveFormScreen: Loading leave types');
      const types = await getLeaveTypesUseCase.execute(true);
      setLeaveTypes(types);
      logger.info('LeaveFormScreen: Leave types loaded', types);
    } catch (error) {
      logger.error('LeaveFormScreen: Error loading leave types', error);
      snackbar.showError('Failed to load leave types');
    } finally {
      setIsLoadingTypes(false);
    }
  };

  const handleTypeSelect = type => {
    setSelectedLeaveType(type.id);
    setSelectedLeaveTypeName(type.name);
    setShowTypeModal(false);
  };

  const requestCameraPermission = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
          {
            title: 'Camera Permission',
            message: 'App needs access to your camera to take photos',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          },
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          snackbar.showWarning(
            'Camera permission is required. Please enable it in Settings.',
          );
          return false;
        }
        return true;
      } catch (err) {
        logger.error(
          'LeaveFormScreen: Error requesting camera permission',
          err,
        );
        return false;
      }
    }
    return true;
  };

  const handleTakePhoto = async () => {
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) return;

    launchCamera(
      {
        mediaType: 'photo',
        quality: 0.8,
        saveToPhotos: true,
      },
      response => {
        if (response.didCancel) {
          logger.info('LeaveFormScreen: User cancelled camera');
        } else if (response.errorCode) {
          logger.error(
            'LeaveFormScreen: Camera error',
            response.errorMessage,
          );
          snackbar.showError('Failed to take photo');
        } else if (response.assets && response.assets.length > 0) {
          setSelectedPhoto(response.assets[0]);
          logger.info('LeaveFormScreen: Photo taken', response.assets[0]);
        }
      },
    );
  };

  const handleChooseFromGallery = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 0.8,
      },
      response => {
        if (response.didCancel) {
          logger.info('LeaveFormScreen: User cancelled gallery');
        } else if (response.errorCode) {
          logger.error(
            'LeaveFormScreen: Gallery error',
            response.errorMessage,
          );
          snackbar.showError('Failed to choose photo');
        } else if (response.assets && response.assets.length > 0) {
          setSelectedPhoto(response.assets[0]);
          logger.info(
            'LeaveFormScreen: Photo selected',
            response.assets[0],
          );
        }
      },
    );
  };

  const handleRemovePhoto = () => {
    setSelectedPhoto(null);
  };

  const formatDateForDisplay = date => {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const formatDateForAPI = date => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const validateForm = () => {
    if (!selectedLeaveType) {
      snackbar.showError('Please select a leave type');
      return false;
    }

    if (startDate > endDate) {
      snackbar.showError('Start date cannot be after end date');
      return false;
    }

    if (!reason.trim()) {
      snackbar.showError('Please enter a reason');
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      logger.info('LeaveFormScreen: Submitting leave request');

      let fileObject = null;
      if (selectedPhoto) {
        fileObject = {
          uri: selectedPhoto.uri,
          type: selectedPhoto.type,
          name: selectedPhoto.fileName || 'leave_attachment.jpg',
        };
      }

      const request = {
        leaveTypeId: selectedLeaveType,
        leaveRequestStart: formatDateForAPI(startDate),
        leaveRequestEnd: formatDateForAPI(endDate),
        leaveRequestReason: reason,
        leaveFile: fileObject,
      };

      logger.info('LeaveFormScreen: Request data', request);

      await createLeaveRequestUseCase.execute(request);

      snackbar.showSuccess('Leave request submitted successfully');
      setTimeout(() => {
        navigation.goBack();
      }, 1500);
    } catch (error) {
      logger.error(
        'LeaveFormScreen: Error submitting leave request',
        error,
      );
      snackbar.showError(error.message || 'Failed to submit leave request');
    } finally {
      setIsLoading(false);
    }
  };

  const renderTypeModal = () => (
    <Modal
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
    </Modal>
  );

  if (isLoadingTypes) {
    return (
      <SafeAreaView style={s.container}>
        <StatusBar
          barStyle={theme.isDark ? 'light-content' : 'dark-content'}
          backgroundColor={theme.white}
        />

        {/* Header */}
        <View style={s.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={s.backButton}>
            <Icon name="arrow-left" size={24} color={theme.textMain} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>New Leave Request</Text>
          <View style={{width: 40}} />
        </View>

        <View style={s.centerContainer}>
          <ActivityIndicator size="large" color={theme.primaryBlue} />
          <Text style={s.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.container}>
      <StatusBar
        barStyle={theme.isDark ? 'light-content' : 'dark-content'}
        backgroundColor={theme.white}
      />

      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={s.backButton}>
          <Icon name="arrow-left" size={24} color={theme.textMain} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>New Leave Request</Text>
        <View style={{width: 40}} />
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
                style={
                  selectedLeaveTypeName
                    ? s.typeText
                    : s.typePlaceholder
                }>
                {selectedLeaveTypeName || 'Select leave type'}
              </Text>
              <Icon name="chevron-down" size={20} color={theme.textSecondary} />
            </TouchableOpacity>
          </View>

          {/* Start Date */}
          <View style={s.fieldContainer}>
            <Text style={s.label}>
              Start Date <Text style={s.required}>*</Text>
            </Text>
            <TouchableOpacity
              style={s.dateButton}
              onPress={() => setShowStartDatePicker(true)}>
              <Icon name="calendar" size={20} color={theme.primaryBlue} />
              <Text style={s.dateButtonText}>
                {formatDateForDisplay(startDate)}
              </Text>
            </TouchableOpacity>
          </View>

          {/* End Date */}
          <View style={s.fieldContainer}>
            <Text style={s.label}>
              End Date <Text style={s.required}>*</Text>
            </Text>
            <TouchableOpacity
              style={s.dateButton}
              onPress={() => setShowEndDatePicker(true)}>
              <Icon name="calendar" size={20} color={theme.primaryBlue} />
              <Text style={s.dateButtonText}>
                {formatDateForDisplay(endDate)}
              </Text>
            </TouchableOpacity>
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

          {/* Photo Attachment */}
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

          {/* Submit Button */}
          <TouchableOpacity
            style={[
              s.submitButton,
              isLoading && s.submitButtonDisabled,
            ]}
            onPress={handleSubmit}
            disabled={isLoading}>
            {isLoading ? (
              <ActivityIndicator color={theme.white} />
            ) : (
              <>
                <Icon name="send" size={20} color={theme.white} />
                <Text style={s.submitButtonText}>
                  Submit Request
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Date Pickers */}
      <CustomDatePicker
        visible={showStartDatePicker}
        date={startDate}
        mode="date"
        minimumDate={new Date()}
        onConfirm={selectedDate => {
          setStartDate(selectedDate);
          // If end date is before the new start date, update end date to match start date
          if (endDate < selectedDate) {
            setEndDate(selectedDate);
          }
          setShowStartDatePicker(false);
        }}
        onCancel={() => setShowStartDatePicker(false)}
      />

      <CustomDatePicker
        visible={showEndDatePicker}
        date={endDate}
        mode="date"
        minimumDate={startDate}
        onConfirm={selectedDate => {
          setEndDate(selectedDate);
          setShowEndDatePicker(false);
        }}
        onCancel={() => setShowEndDatePicker(false)}
      />

      {renderTypeModal()}

      <Snackbar {...snackbar} />
    </SafeAreaView>
  );
};

const styles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: SPACING.md,
      paddingVertical: SPACING.md,
      backgroundColor: theme.white,
      borderBottomWidth: 1,
      borderBottomColor: theme.borderColor,
      elevation: 2,
      shadowColor: '#000',
      shadowOffset: {width: 0, height: 2},
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    backButton: {
      width: 40,
      height: 40,
      justifyContent: 'center',
      alignItems: 'center',
    },
    headerTitle: {
      fontSize: TYPOGRAPHY.h2.fontSize,
      fontWeight: TYPOGRAPHY.h2.fontWeight,
      color: theme.textMain,
    },
    content: {
      flex: 1,
    },
    centerContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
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
      fontSize: TYPOGRAPHY.body.fontSize,
      fontWeight: '600',
      color: theme.text,
      marginBottom: SPACING.xs,
    },
    required: {
      color: theme.error,
      fontWeight: 'bold',
    },
    typeSelector: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: theme.white,
      borderRadius: 8,
      paddingHorizontal: SPACING.md,
      paddingVertical: SPACING.sm,
      borderWidth: 1,
      borderColor: theme.borderColor,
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
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.white,
      borderWidth: 1,
      borderColor: theme.borderColor,
      borderRadius: 8,
      padding: SPACING.md,
      gap: SPACING.sm,
    },
    dateButtonText: {
      flex: 1,
      fontSize: TYPOGRAPHY.body.fontSize,
      color: theme.text,
    },
    textArea: {
      backgroundColor: theme.white,
      borderWidth: 1,
      borderColor: theme.borderColor,
      borderRadius: 8,
      padding: SPACING.md,
      fontSize: TYPOGRAPHY.body.fontSize,
      color: theme.text,
      minHeight: 100,
    },
    imageActions: {
      flexDirection: 'row',
      gap: SPACING.md,
    },
    imageButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: SPACING.xs,
      backgroundColor: theme.white,
      borderRadius: 8,
      paddingVertical: SPACING.md,
      borderWidth: 1,
      borderColor: theme.primaryBlue,
    },
    imageButtonText: {
      fontSize: TYPOGRAPHY.body.fontSize,
      color: theme.primaryBlue,
      fontWeight: '500',
    },
    photoButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.white,
      borderWidth: 1,
      borderColor: theme.borderColor,
      borderRadius: 8,
      padding: SPACING.lg,
      gap: SPACING.sm,
    },
    photoButtonText: {
      fontSize: TYPOGRAPHY.body.fontSize,
      color: theme.primaryBlue,
      fontWeight: '500',
    },
    photoPreviewContainer: {
      position: 'relative',
      alignSelf: 'flex-start',
    },
    photoPreview: {
      width: 100,
      height: 100,
      borderRadius: 8,
      borderWidth: 2,
      borderColor: theme.success,
    },
    removePhotoButton: {
      position: 'absolute',
      top: -8,
      right: -8,
      backgroundColor: theme.white,
      borderRadius: 12,
    },
    submitButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.primaryBlue,
      borderRadius: 8,
      padding: SPACING.md,
      marginTop: SPACING.md,
      gap: SPACING.sm,
    },
    submitButtonDisabled: {
      opacity: 0.6,
    },
    submitButtonText: {
      fontSize: TYPOGRAPHY.body.fontSize,
      fontWeight: '600',
      color: theme.white,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'flex-end',
    },
    modalContent: {
      backgroundColor: theme.white,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      maxHeight: '50%',
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: SPACING.md,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    modalTitle: {
      ...TYPOGRAPHY.h3,
      color: theme.textMain,
      fontWeight: '600',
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
