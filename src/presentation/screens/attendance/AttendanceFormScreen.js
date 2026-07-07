import React, {useState, useEffect, useMemo} from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Platform,
  Image,
  PermissionsAndroid,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useNavigation, useRoute} from '@react-navigation/native';
import {useAppTheme} from '../../theme/useAppTheme';
import {SPACING} from '../../theme/spacing';
import {TYPOGRAPHY} from '../../theme/typography';
import {launchCamera} from 'react-native-image-picker';
import {diContainer} from '../../../di/container';
import {Logger} from '../../../infrastructure/logger/Logger';
import {CustomDatePicker} from '../../components/common/CustomDatePicker';
import {API_CONFIG} from '../../../shared/constants/ApiConstants';
import ConfirmModal from '../../components/common/ConfirmModal';
import {useDialog} from '../../hooks/useDialog';

const AttendanceFormScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => styles(theme), [theme]);
  const navigation = useNavigation();
  const {dialogProps, show} = useDialog();
  const route = useRoute();

  const editMode = route.params?.editMode || false;
  const attendanceData = route.params?.attendanceData;

  const [dateTaskReceived, setDateTaskReceived] = useState(new Date());
  const [taskDueDate, setTaskDueDate] = useState(new Date());
  const [activityDetail, setActivityDetail] = useState('');
  const [startTime, setStartTime] = useState(new Date());
  const [endTime, setEndTime] = useState(new Date());
  const [photoUri, setPhotoUri] = useState(null);
  const [projectId, setProjectId] = useState('');

  const [showDateTaskReceivedPicker, setShowDateTaskReceivedPicker] =
    useState(false);
  const [showTaskDueDatePicker, setShowTaskDueDatePicker] = useState(false);
  const [showStartTimePicker, setShowStartTimePicker] = useState(false);
  const [showEndTimePicker, setShowEndTimePicker] = useState(false);
  const [pickerMode, setPickerMode] = useState('date');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isLocalFileUri = uri =>
    uri.startsWith('file://') || uri.startsWith('content://');

  const getDisplayPhotoUri = uri => {
    if (uri.startsWith('http://') || uri.startsWith('https://')) {
      return uri;
    }
    if (uri.startsWith('/')) {
      return `${API_CONFIG.baseUrl}${uri}`;
    }
    return uri;
  };

  const getActiveProjectUseCase = useMemo(
    () => diContainer.get('GetActiveProjectUseCase'),
    [],
  );
  const createAttendanceUseCase = useMemo(
    () => diContainer.get('CreateAttendanceUseCase'),
    [],
  );
  const updateAttendanceUseCase = useMemo(
    () => diContainer.get('UpdateAttendanceUseCase'),
    [],
  );

  useEffect(() => {
    if (editMode && attendanceData) {
      // Load data for edit mode
      loadAttendanceDataForEdit();
    } else {
      // Load project for create mode
      loadActiveProject();
    }
  }, []);

  const loadAttendanceDataForEdit = () => {
    try {
      if (!attendanceData) {
        throw new Error('Attendance data is empty');
      }

      const safeDate = value => {
        if (!value) return new Date();
        const d = new Date(value);
        return Number.isNaN(d.getTime()) ? new Date() : d;
      };

      // Parse time strings (HH:mm:ss format)
      const parseTime = timeStr => {
        if (!timeStr || typeof timeStr !== 'string') {
          return new Date();
        }
        const [hours, minutes] = timeStr.split(':');
        const parsedHours = Number.parseInt(hours || '0', 10);
        const parsedMinutes = Number.parseInt(minutes || '0', 10);
        const date = new Date();
        date.setHours(
          Number.isNaN(parsedHours) ? 0 : parsedHours,
          Number.isNaN(parsedMinutes) ? 0 : parsedMinutes,
          0,
        );
        return date;
      };

      setProjectId(attendanceData.projectId || '');
      setDateTaskReceived(safeDate(attendanceData.attendanceDateTaskReceived));
      setTaskDueDate(safeDate(attendanceData.attendanceTaskDueDate));
      setActivityDetail(attendanceData.attendanceActivity || '');

      setStartTime(parseTime(attendanceData.attendanceStartTime));
      setEndTime(parseTime(attendanceData.attendanceEndTime));

      if (attendanceData.attendanceFile) {
        setPhotoUri(getDisplayPhotoUri(attendanceData.attendanceFile));
      }

      Logger.info('✅ Loaded attendance data for editing', {
        id: attendanceData.id,
        hasStartTime: !!attendanceData.attendanceStartTime,
        hasEndTime: !!attendanceData.attendanceEndTime,
        hasDueDate: !!attendanceData.attendanceTaskDueDate,
      });
    } catch (error) {
      Logger.error('❌ Failed to load attendance data:', error);
      show({type: 'info', variant: 'error', title: 'Failed to Load', message: 'Failed to load attendance data'});
      navigation.goBack();
    }
  };

  const loadActiveProject = async () => {
    try {
      setIsLoading(true);
      const project = await getActiveProjectUseCase.execute();

      if (!project) {
        show({type: 'info', variant: 'error', title: 'No Project', message: 'No active project found. Please contact your administrator.'});
        navigation.goBack();
        return;
      }

      setProjectId(project.id);
      Logger.info('✅ Active project loaded:', project.name);
    } catch (error) {
      Logger.error('❌ Failed to load active project:', error);
      show({type: 'info', variant: 'error', title: 'Failed to Load', message: 'Failed to load project data'});
      navigation.goBack();
    } finally {
      setIsLoading(false);
    }
  };

  const requestCameraPermission = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
          {
            title: 'Camera Permission',
            message:
              'This app needs access to your camera to take photos for attendance.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          },
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        Logger.error('❌ Camera permission error:', err);
        return false;
      }
    }
    return true; // iOS handles permissions automatically
  };

  const handleOpenCamera = async () => {
    try {
      Logger.info('📷 Requesting camera permission...');

      // Request permission first
      const hasPermission = await requestCameraPermission();
      if (!hasPermission) {
        show({
          type: 'confirm',
          variant: 'warning',
          title: 'Camera Permission Required',
          message: 'Camera permission is needed to take a photo. Open app settings to enable it.',
          confirmText: 'Go to Settings',
          onConfirm: () => {
            show({type: 'info', variant: 'info', title: 'How to Enable Permission', message: 'Open Settings > Apps > GhrisMob > Permissions > Camera, then enable it.'});
          },
        });
        return;
      }

      Logger.info('📷 Opening camera...');

      const result = await launchCamera({
        mediaType: 'photo',
        cameraType: 'back',
        quality: 0.7,
        saveToPhotos: false,
        includeBase64: false,
      });

      if (result.didCancel) {
        Logger.info('📷 User cancelled camera');
        return;
      }

      if (result.errorCode) {
        Logger.error('❌ Camera error code:', result.errorCode);
        show({type: 'info', variant: 'error', title: 'Camera Error', message: `Camera error: ${result.errorMessage || result.errorCode}`});
        return;
      }

      if (result.assets && result.assets[0]) {
        const uri = result.assets[0].uri;
        setPhotoUri(uri || null);
        Logger.info('✅ Photo captured:', uri);
        show({type: 'info', variant: 'success', title: 'Photo Captured', message: 'Photo captured successfully.'});
      } else {
        Logger.warn('⚠️ No photo captured');
      }
    } catch (error) {
      Logger.error('❌ Camera error:', error);
      show({type: 'info', variant: 'error', title: 'Failed to Open Camera', message: error.message || 'Failed to open camera. Check camera permission in app settings.'});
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
      show({type: 'info', variant: 'warning', title: 'Required', message: 'Please complete all required fields.'});
      return;
    }

    // Validate date constraints (skip for edit mode if dates unchanged)
    if (!editMode) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const taskReceivedDate = new Date(dateTaskReceived);
      taskReceivedDate.setHours(0, 0, 0, 0);

      const dueDateOnly = new Date(taskDueDate);
      dueDateOnly.setHours(0, 0, 0, 0);

      if (taskReceivedDate > today) {
        show({type: 'info', variant: 'warning', title: 'Invalid Date', message: 'Task received date cannot be in the future.'});
        return;
      }

      if (dueDateOnly < today) {
        show({type: 'info', variant: 'warning', title: 'Invalid Date', message: 'Task due date cannot be in the past.'});
        return;
      }
    }

    if (!projectId) {
      show({type: 'info', variant: 'error', title: 'Error', message: 'Project ID not found.'});
      return;
    }

    try {
      setIsSubmitting(true);

      // Format dates and times
      const dateTaskReceivedStr = dateTaskReceived.toISOString().split('T')[0]; // YYYY-MM-DD
      const taskDueDateStr = taskDueDate.toISOString().split('T')[0]; // YYYY-MM-DD
      const startTimeStr = startTime.toTimeString().split(' ')[0]; // HH:mm:ss
      const endTimeStr = endTime.toTimeString().split(' ')[0]; // HH:mm:ss

      // Only upload newly captured local files. Existing server URLs/paths are not re-uploaded.
      let fileObject = undefined;
      if (photoUri && isLocalFileUri(photoUri)) {
        const filename = photoUri.split('/').pop() || 'attendance.jpg';
        fileObject = {
          uri:
            Platform.OS === 'ios' ? photoUri.replace('file://', '') : photoUri,
          type: 'image/jpeg',
          name: filename,
        };
      }

      if (editMode && attendanceData) {
        // Update attendance
        Logger.info('📤 Updating attendance:', {
          attendanceId: attendanceData.id,
          dateTaskReceived: dateTaskReceivedStr,
          taskDueDate: taskDueDateStr,
          startTime: startTimeStr,
          endTime: endTimeStr,
          projectId,
        });

        await updateAttendanceUseCase.execute({
          attendanceId: attendanceData.id,
          attendanceDateTaskReceived: dateTaskReceivedStr,
          attendanceStartTime: startTimeStr,
          attendanceEndTime: endTimeStr,
          attendanceActivity: activityDetail,
          attendanceTaskDueDate: taskDueDateStr,
          projectId: projectId,
          attendanceFile: fileObject,
        });

        Logger.info('✅ Attendance updated successfully');

        show({
          type: 'info',
          variant: 'success',
          title: 'Attendance Updated',
          message: 'Attendance updated successfully.',
          onConfirm: () => navigation.goBack(),
        });
      } else {
        // Create new attendance
        Logger.info('📤 Submitting attendance:', {
          dateTaskReceived: dateTaskReceivedStr,
          taskDueDate: taskDueDateStr,
          startTime: startTimeStr,
          endTime: endTimeStr,
          projectId,
        });

        await createAttendanceUseCase.execute({
          attendanceDateTaskReceived: dateTaskReceivedStr,
          attendanceStartTime: startTimeStr,
          attendanceEndTime: endTimeStr,
          attendanceActivity: activityDetail,
          attendanceTaskDueDate: taskDueDateStr,
          projectId: projectId,
          attendanceFile: fileObject,
        });

        Logger.info('✅ Attendance submitted successfully');

        show({
          type: 'info',
          variant: 'success',
          title: 'Attendance Submitted',
          message: 'Attendance submitted successfully.',
          onConfirm: () => navigation.goBack(),
        });
      }
    } catch (error) {
      Logger.error(
        `❌ Failed to ${editMode ? 'update' : 'submit'} attendance:`,
        error,
      );
      show({type: 'info', variant: 'error', title: 'Failed', message: error.message || `Failed to ${editMode ? 'update' : 'submit'} attendance`});
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = date => {
    return date.toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = date => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  if (isLoading) {
    return (
      <SafeAreaView style={s.container}>
        <View style={s.loadingContainer}>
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
        <Text style={s.headerTitle}>
          {editMode ? 'Edit Attendance' : 'New Attendance'}
        </Text>
        <View style={{width: 40}} />
      </View>

      <ScrollView style={s.content}>
        {/* Date Task Received */}
        <View style={s.inputGroup}>
          <Text style={s.label}>
            Date Task Received <Text style={s.required}>*</Text>
          </Text>
          <Text style={s.helperText}>Maximum: Today</Text>
          <TouchableOpacity
            style={s.pickerButton}
            onPress={() => setShowDateTaskReceivedPicker(true)}>
            <Text style={s.pickerText}>
              {formatDate(dateTaskReceived)}
            </Text>
            <Icon name="calendar" size={20} color={theme.textSecondary} />
          </TouchableOpacity>
        </View>

        {showDateTaskReceivedPicker && (
          <CustomDatePicker
            visible={showDateTaskReceivedPicker}
            date={dateTaskReceived}
            mode="date"
            maximumDate={new Date()}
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
            <Text style={s.pickerText}>
              {formatTime(startTime)}
            </Text>
            <Icon name="clock-outline" size={20} color={theme.textSecondary} />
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
            <Icon name="clock-outline" size={20} color={theme.textSecondary} />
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
            <Text style={s.pickerText}>
              {formatDate(taskDueDate)}
            </Text>
            <Icon name="calendar-check" size={20} color={theme.textSecondary} />
          </TouchableOpacity>
        </View>

        {showTaskDueDatePicker && (
          <CustomDatePicker
            visible={showTaskDueDatePicker}
            date={taskDueDate}
            mode="date"
            minimumDate={new Date()}
            onConfirm={selectedDate => {
              setTaskDueDate(selectedDate);
              setShowTaskDueDatePicker(false);
            }}
            onCancel={() => setShowTaskDueDatePicker(false)}
          />
        )}

        {/* Open Camera Button */}
        <TouchableOpacity
          style={s.cameraButton}
          onPress={handleOpenCamera}>
          <Icon name="camera" size={20} color={theme.white} />
          <Text style={s.cameraButtonText}>
            {photoUri ? 'Retake Photo' : 'Open Camera'}
          </Text>
        </TouchableOpacity>

        {photoUri && (
          <View style={s.photoPreviewContainer}>
            <Image
              source={{uri: photoUri}}
              style={s.photoThumbnail}
            />

            <View style={s.photoInfo}>
              <Icon name="check-circle" size={16} color={theme.success} />
              <Text style={s.photoText}>
                Photo captured successfully
              </Text>
            </View>
            <TouchableOpacity
              style={s.removePhotoButton}
              onPress={() => {
                setPhotoUri(null);
                Logger.info('🗑️ Photo removed');
              }}>
              <Icon
                name="close-circle"
                size={20}
                color={theme.danger || '#ef4444'}
              />
            </TouchableOpacity>
          </View>
        )}

        {/* Submit Button */}
        <TouchableOpacity
          style={[
            s.submitButton,
            isSubmitting && s.submitButtonDisabled,
          ]}
          onPress={handleSubmit}
          disabled={isSubmitting}>
          {isSubmitting ? (
            <ActivityIndicator color={theme.white} />
          ) : (
            <Text style={s.submitButtonText}>
              {editMode ? 'Update' : 'Submit'}
            </Text>
          )}
        </TouchableOpacity>

        <View style={{height: SPACING.xxl}} />
      </ScrollView>

      <ConfirmModal {...dialogProps} />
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
      borderBottomColor: theme.border,
    },
    backButton: {
      width: 40,
      height: 40,
      justifyContent: 'center',
      alignItems: 'center',
    },
    headerTitle: {
      ...TYPOGRAPHY.h3,
      color: theme.textMain,
      fontWeight: '600',
    },
    content: {
      flex: 1,
      paddingHorizontal: SPACING.lg,
      paddingTop: SPACING.lg,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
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
      ...TYPOGRAPHY.body,
      fontWeight: '500',
      color: theme.textMain,
      marginBottom: SPACING.xs,
    },
    required: {
      color: '#FF0000',
      fontWeight: 'bold',
    },
    helperText: {
      fontSize: TYPOGRAPHY.fontSize.sm,
      color: theme.textSecondary,
      marginBottom: SPACING.xs,
      fontStyle: 'italic',
    },
    pickerButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: theme.white,
      borderWidth: 1,
      borderColor: theme.borderColor,
      borderRadius: 8,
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
      borderColor: theme.borderColor,
      borderRadius: 8,
      paddingHorizontal: SPACING.md,
      paddingVertical: SPACING.md,
      fontSize: TYPOGRAPHY.fontSize.md,
      color: theme.textMain,
      minHeight: 100,
      textAlignVertical: 'top',
    },
    cameraButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.primaryBlue,
      borderRadius: 12,
      paddingVertical: SPACING.md,
      marginTop: SPACING.md,
      gap: SPACING.sm,
    },
    cameraButtonText: {
      fontSize: TYPOGRAPHY.fontSize.md,
      fontWeight: TYPOGRAPHY.fontWeight.semibold,
      color: theme.white,
    },
    photoPreviewContainer: {
      marginTop: SPACING.md,
      backgroundColor: theme.white,
      borderRadius: 12,
      padding: SPACING.md,
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.success || '#10b981',
    },
    photoThumbnail: {
      width: 60,
      height: 60,
      borderRadius: 8,
      marginRight: SPACING.md,
    },
    photoInfo: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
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
      borderRadius: 8,
      paddingVertical: SPACING.md,
      alignItems: 'center',
      marginTop: SPACING.xl,
    },
    submitButtonDisabled: {
      opacity: 0.6,
    },
    submitButtonText: {
      fontSize: TYPOGRAPHY.fontSize.lg,
      fontWeight: TYPOGRAPHY.fontWeight.bold,
      color: theme.white,
    },
  });

export default AttendanceFormScreen;
