import React, { useState, useEffect } from 'react';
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
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { diContainer } from '../../../di/container';
import { GetLeaveTypesUseCase } from '../../../core/usecases/leave/GetLeaveTypesUseCase';
import { CreateLeaveRequestUseCase } from '../../../core/usecases/leave/CreateLeaveRequestUseCase';
import { LeaveType } from '../../../core/entities/Leave';
import { Logger } from '../../../infrastructure/logger/Logger';
import { useAppTheme } from '../../theme/useAppTheme';
import { SPACING } from '../../theme/spacing';
import { TYPOGRAPHY } from '../../theme/typography';
import { RootStackParamList } from '../../navigation/types';
import { CustomDatePicker } from '../../components/common/CustomDatePicker';
import Snackbar from '../../components/common/Snackbar';
import { useSnackbar } from '../../hooks/useSnackbar';

const logger = Logger;

type NewLeaveRequestScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'NewLeaveRequest'
>;

export const NewLeaveRequestScreen: React.FC = () => {
  const theme = useAppTheme();
  const navigation = useNavigation<NewLeaveRequestScreenNavigationProp>();
  const snackbar = useSnackbar();

  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
  const [selectedLeaveType, setSelectedLeaveType] = useState<string>('');
  const [selectedLeaveTypeName, setSelectedLeaveTypeName] = useState<string>('');
  const [showTypeModal, setShowTypeModal] = useState(false);
  const [startDate, setStartDate] = useState<Date>(new Date());
  const [endDate, setEndDate] = useState<Date>(new Date());
  const [reason, setReason] = useState('');
  const [selectedPhoto, setSelectedPhoto] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingTypes, setIsLoadingTypes] = useState(true);

  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);

  const getLeaveTypesUseCase = diContainer.resolve<GetLeaveTypesUseCase>(
    'GetLeaveTypesUseCase'
  );
  const createLeaveRequestUseCase = diContainer.resolve<CreateLeaveRequestUseCase>(
    'CreateLeaveRequestUseCase'
  );

  useEffect(() => {
    loadLeaveTypes();
  }, []);

  const loadLeaveTypes = async () => {
    try {
      logger.info('NewLeaveRequestScreen: Loading leave types');
      const types = await getLeaveTypesUseCase.execute(true);
      setLeaveTypes(types);
      logger.info('NewLeaveRequestScreen: Leave types loaded', types);
    } catch (error) {
      logger.error('NewLeaveRequestScreen: Error loading leave types', error);
      snackbar.showError('Failed to load leave types');
    } finally {
      setIsLoadingTypes(false);
    }
  };

  const handleTypeSelect = (type: LeaveType) => {
    setSelectedLeaveType(type.id);
    setSelectedLeaveTypeName(type.name);
    setShowTypeModal(false);
  };

  const requestCameraPermission = async (): Promise<boolean> => {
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
          }
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          snackbar.showWarning('Camera permission is required. Please enable it in Settings.');
          return false;
        }
        return true;
      } catch (err) {
        logger.error('NewLeaveRequestScreen: Error requesting camera permission', err);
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
      (response) => {
        if (response.didCancel) {
          logger.info('NewLeaveRequestScreen: User cancelled camera');
        } else if (response.errorCode) {
          logger.error('NewLeaveRequestScreen: Camera error', response.errorMessage);
          snackbar.showError('Failed to take photo');
        } else if (response.assets && response.assets.length > 0) {
          setSelectedPhoto(response.assets[0]);
          logger.info('NewLeaveRequestScreen: Photo taken', response.assets[0]);
        }
      }
    );
  };

  const handleChooseFromGallery = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 0.8,
      },
      (response) => {
        if (response.didCancel) {
          logger.info('NewLeaveRequestScreen: User cancelled gallery');
        } else if (response.errorCode) {
          logger.error('NewLeaveRequestScreen: Gallery error', response.errorMessage);
          snackbar.showError('Failed to choose photo');
        } else if (response.assets && response.assets.length > 0) {
          setSelectedPhoto(response.assets[0]);
          logger.info('NewLeaveRequestScreen: Photo selected', response.assets[0]);
        }
      }
    );
  };

  const handleRemovePhoto = () => {
    setSelectedPhoto(null);
  };

  const formatDateForDisplay = (date: Date) => {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const formatDateForAPI = (date: Date) => {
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
      logger.info('NewLeaveRequestScreen: Submitting leave request');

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

      logger.info('NewLeaveRequestScreen: Request data', request);

      await createLeaveRequestUseCase.execute(request);

      snackbar.showSuccess('Leave request submitted successfully');
      setTimeout(() => {
        navigation.goBack();
      }, 1500);
    } catch (error: any) {
      logger.error('NewLeaveRequestScreen: Error submitting leave request', error);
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
      onRequestClose={() => setShowTypeModal(false)}
    >
      <View style={styles(theme).modalOverlay}>
        <View style={styles(theme).modalContent}>
          <View style={styles(theme).modalHeader}>
            <Text style={styles(theme).modalTitle}>Select Leave Type</Text>
            <TouchableOpacity onPress={() => setShowTypeModal(false)}>
              <Icon name="close" size={24} color={theme.textMain} />
            </TouchableOpacity>
          </View>
          <ScrollView style={styles(theme).modalList}>
            {leaveTypes.map(type => (
              <TouchableOpacity
                key={type.id}
                style={styles(theme).modalItem}
                onPress={() => handleTypeSelect(type)}
              >
                <Text style={styles(theme).modalItemText}>{type.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  if (isLoadingTypes) {
    return (
      <SafeAreaView style={styles(theme).container}>
        <StatusBar barStyle="dark-content" backgroundColor={theme.white} />
        
        {/* Header */}
        <View style={styles(theme).header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles(theme).backButton}>
            <Icon name="arrow-left" size={24} color={theme.textMain} />
          </TouchableOpacity>
          <Text style={styles(theme).headerTitle}>New Leave Request</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles(theme).centerContainer}>
          <ActivityIndicator size="large" color={theme.primaryBlue} />
          <Text style={styles(theme).loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles(theme).container}>
      <StatusBar barStyle="dark-content" backgroundColor={theme.white} />
      
      {/* Header */}
      <View style={styles(theme).header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles(theme).backButton}>
          <Icon name="arrow-left" size={24} color={theme.textMain} />
        </TouchableOpacity>
        <Text style={styles(theme).headerTitle}>New Leave Request</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles(theme).content}>
        <View style={styles(theme).form}>
          {/* Leave Type Dropdown */}
          <View style={styles(theme).fieldContainer}>
            <Text style={styles(theme).label}>
              Leave Type <Text style={styles(theme).required}>*</Text>
            </Text>
            <TouchableOpacity
              style={styles(theme).typeSelector}
              onPress={() => setShowTypeModal(true)}
            >
              <Text style={selectedLeaveTypeName ? styles(theme).typeText : styles(theme).typePlaceholder}>
                {selectedLeaveTypeName || 'Select leave type'}
              </Text>
              <Icon name="chevron-down" size={20} color={theme.textSecondary} />
            </TouchableOpacity>
          </View>

          {/* Start Date */}
          <View style={styles(theme).fieldContainer}>
            <Text style={styles(theme).label}>
              Start Date <Text style={styles(theme).required}>*</Text>
            </Text>
            <TouchableOpacity
              style={styles(theme).dateButton}
              onPress={() => setShowStartDatePicker(true)}
            >
              <Icon name="calendar" size={20} color={theme.primaryBlue} />
              <Text style={styles(theme).dateButtonText}>{formatDateForDisplay(startDate)}</Text>
            </TouchableOpacity>
          </View>

          {/* End Date */}
          <View style={styles(theme).fieldContainer}>
            <Text style={styles(theme).label}>
              End Date <Text style={styles(theme).required}>*</Text>
            </Text>
            <TouchableOpacity
              style={styles(theme).dateButton}
              onPress={() => setShowEndDatePicker(true)}
            >
              <Icon name="calendar" size={20} color={theme.primaryBlue} />
              <Text style={styles(theme).dateButtonText}>{formatDateForDisplay(endDate)}</Text>
            </TouchableOpacity>
          </View>

          {/* Reason */}
          <View style={styles(theme).fieldContainer}>
            <Text style={styles(theme).label}>
              Reason <Text style={styles(theme).required}>*</Text>
            </Text>
            <TextInput
              style={styles(theme).textArea}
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
          <View style={styles(theme).fieldContainer}>
            <Text style={styles(theme).label}>Attachment (Optional)</Text>
            
            {!selectedPhoto && (
              <View style={styles(theme).imageActions}>
                <TouchableOpacity
                  style={styles(theme).imageButton}
                  onPress={handleTakePhoto}
                >
                  <Icon name="camera" size={24} color={theme.primaryBlue} />
                  <Text style={styles(theme).imageButtonText}>Camera</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles(theme).imageButton}
                  onPress={handleChooseFromGallery}
                >
                  <Icon name="image" size={24} color={theme.primaryBlue} />
                  <Text style={styles(theme).imageButtonText}>Gallery</Text>
                </TouchableOpacity>
              </View>
            )}

            {selectedPhoto && (
              <View style={styles(theme).photoPreviewContainer}>
                <Image source={{ uri: selectedPhoto.uri }} style={styles(theme).photoPreview} />
                <TouchableOpacity style={styles(theme).removePhotoButton} onPress={handleRemovePhoto}>
                  <Icon name="close-circle" size={24} color={theme.error} />
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={[styles(theme).submitButton, isLoading && styles(theme).submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color={theme.white} />
            ) : (
              <>
                <Icon name="send" size={20} color={theme.white} />
                <Text style={styles(theme).submitButtonText}>Submit Request</Text>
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
        onConfirm={(selectedDate) => {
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
        onConfirm={(selectedDate) => {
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

const styles = (theme: any) => StyleSheet.create({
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
    shadowOffset: { width: 0, height: 2 },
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
    fontWeight: TYPOGRAPHY.h2.fontWeight as any,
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
    color: '#FF0000',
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

export default NewLeaveRequestScreen;

