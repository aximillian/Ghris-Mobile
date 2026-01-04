import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  ActivityIndicator,
  Platform,
  Image,
  PermissionsAndroid,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation, NavigationProp } from '@react-navigation/native';
import { RootStackParamList } from '../../navigation/types';
import { useAppTheme } from '../../theme/useAppTheme';
import { SPACING } from '../../theme/spacing';
import { TYPOGRAPHY } from '../../theme/typography';
import { launchCamera } from 'react-native-image-picker';
import { diContainer } from '../../../di/container';
import { GetActiveProjectUseCase } from '../../../core/usecases/project/GetActiveProjectUseCase';
import { CreateAttendanceUseCase } from '../../../core/usecases/attendance/CreateAttendanceUseCase';
import { Logger } from '../../../infrastructure/logger/Logger';
import { CustomDatePicker } from '../../components/common/CustomDatePicker';

const NewAttendanceScreen: React.FC = () => {
  const theme = useAppTheme();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  
  const [dateTaskReceived, setDateTaskReceived] = useState(new Date());
  const [taskDueDate, setTaskDueDate] = useState(new Date());
  const [activityDetail, setActivityDetail] = useState('');
  const [startTime, setStartTime] = useState(new Date());
  const [endTime, setEndTime] = useState(new Date());
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [projectId, setProjectId] = useState<string>('');
  
  const [showDateTaskReceivedPicker, setShowDateTaskReceivedPicker] = useState(false);
  const [showTaskDueDatePicker, setShowTaskDueDatePicker] = useState(false);
  const [showStartTimePicker, setShowStartTimePicker] = useState(false);
  const [showEndTimePicker, setShowEndTimePicker] = useState(false);
  const [pickerMode, setPickerMode] = useState<'date' | 'time'>('date');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const getActiveProjectUseCase = diContainer.get<GetActiveProjectUseCase>('GetActiveProjectUseCase');
  const createAttendanceUseCase = diContainer.get<CreateAttendanceUseCase>('CreateAttendanceUseCase');

  useEffect(() => {
    loadActiveProject();
  }, []);

  const loadActiveProject = async () => {
    try {
      setIsLoading(true);
      const project = await getActiveProjectUseCase.execute();
      
      if (!project) {
        Alert.alert('Error', 'No active project found. Please contact your administrator.');
        navigation.goBack();
        return;
      }
      
      setProjectId(project.id);
      Logger.info('✅ Active project loaded:', project.name);
    } catch (error: any) {
      Logger.error('❌ Failed to load active project:', error);
      Alert.alert('Error', 'Failed to load project data');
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
            message: 'This app needs access to your camera to take photos for attendance.',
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
        Alert.alert(
          'Permission Denied',
          'Camera permission is required to take photos. Please grant permission in app settings.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Open Settings', onPress: () => {
              // On Android, user needs to manually open settings
              Alert.alert('Info', 'Please go to Settings > Apps > GhrisMob > Permissions > Camera and enable it.');
            }},
          ]
        );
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
        Alert.alert('Error', `Camera error: ${result.errorMessage || result.errorCode}`);
        return;
      }

      if (result.assets && result.assets[0]) {
        const uri = result.assets[0].uri;
        setPhotoUri(uri || null);
        Logger.info('✅ Photo captured:', uri);
        Alert.alert('Success', 'Photo captured successfully');
      } else {
        Logger.warn('⚠️ No photo captured');
      }
    } catch (error: any) {
      Logger.error('❌ Camera error:', error);
      Alert.alert('Error', error.message || 'Failed to open camera. Please check camera permissions in app settings.');
    }
  };

  const handleSubmit = async () => {
    // Validation
    if (!dateTaskReceived || !taskDueDate || !startTime || !endTime || !activityDetail.trim()) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }

    // Validate date constraints
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const taskReceivedDate = new Date(dateTaskReceived);
    taskReceivedDate.setHours(0, 0, 0, 0);
    
    const dueDateOnly = new Date(taskDueDate);
    dueDateOnly.setHours(0, 0, 0, 0);
    
    if (taskReceivedDate > today) {
      Alert.alert('Error', 'Date Task Received cannot be in the future');
      return;
    }
    
    if (dueDateOnly < today) {
      Alert.alert('Error', 'Task Due Date cannot be in the past');
      return;
    }

    if (!projectId) {
      Alert.alert('Error', 'Project ID not found');
      return;
    }

    try {
      setIsSubmitting(true);

      const formData = new FormData();
      
      // Format dates and times
      const dateTaskReceivedStr = dateTaskReceived.toISOString().split('T')[0]; // YYYY-MM-DD
      const taskDueDateStr = taskDueDate.toISOString().split('T')[0]; // YYYY-MM-DD
      const startTimeStr = startTime.toTimeString().split(' ')[0]; // HH:mm:ss
      const endTimeStr = endTime.toTimeString().split(' ')[0]; // HH:mm:ss

      formData.append('AttendanceDateTaskReceived', dateTaskReceivedStr);
      formData.append('AttendanceStartTime', startTimeStr);
      formData.append('AttendanceEndTime', endTimeStr);
      formData.append('AttendanceActivity', activityDetail);
      formData.append('AttendanceTaskDueDate', taskDueDateStr);
      formData.append('ProjectId', projectId);

      // Add photo if exists
      if (photoUri) {
        const filename = photoUri.split('/').pop() || 'attendance.jpg';
        const fileType = 'image/jpeg';
        
        formData.append('attendanceFile', {
          uri: Platform.OS === 'ios' ? photoUri.replace('file://', '') : photoUri,
          type: fileType,
          name: filename,
        } as any);
      }

      Logger.info('📤 Submitting attendance:', {
        dateTaskReceived: dateTaskReceivedStr,
        taskDueDate: taskDueDateStr,
        startTime: startTimeStr,
        endTime: endTimeStr,
        projectId,
      });

      // Prepare file object if photo exists
      let fileObject: any = undefined;
      if (photoUri) {
        const filename = photoUri.split('/').pop() || 'attendance.jpg';
        fileObject = {
          uri: Platform.OS === 'ios' ? photoUri.replace('file://', '') : photoUri,
          type: 'image/jpeg',
          name: filename,
        };
      }

      // Call API to submit attendance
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

      Alert.alert(
        'Success',
        'Attendance submitted successfully',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error: any) {
      Logger.error('❌ Failed to submit attendance:', error);
      Alert.alert('Error', error.message || 'Failed to submit attendance');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles(theme).container}>
        <View style={styles(theme).loadingContainer}>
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
        <Text style={styles(theme).headerTitle}>New Attendance</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles(theme).content}>
        {/* Date Task Received */}
        <View style={styles(theme).inputGroup}>
          <Text style={styles(theme).label}>
            Date Task Received <Text style={styles(theme).required}>*</Text>
          </Text>
          <Text style={styles(theme).helperText}>Maximum: Today</Text>
          <TouchableOpacity
            style={styles(theme).pickerButton}
            onPress={() => setShowDateTaskReceivedPicker(true)}
          >
            <Text style={styles(theme).pickerText}>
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
            onConfirm={(selectedDate) => {
              setDateTaskReceived(selectedDate);
              setShowDateTaskReceivedPicker(false);
            }}
            onCancel={() => setShowDateTaskReceivedPicker(false)}
          />
        )}

        {/* Start Time */}
        <View style={styles(theme).inputGroup}>
          <Text style={styles(theme).label}>
            Start Time <Text style={styles(theme).required}>*</Text>
          </Text>
          <TouchableOpacity
            style={styles(theme).pickerButton}
            onPress={() => setShowStartTimePicker(true)}
          >
            <Text style={styles(theme).pickerText}>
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
            onConfirm={(selectedTime) => {
              setStartTime(selectedTime);
              setShowStartTimePicker(false);
            }}
            onCancel={() => setShowStartTimePicker(false)}
          />
        )}

        {/* End Time */}
        <View style={styles(theme).inputGroup}>
          <Text style={styles(theme).label}>
            End Time <Text style={styles(theme).required}>*</Text>
          </Text>
          <TouchableOpacity
            style={styles(theme).pickerButton}
            onPress={() => setShowEndTimePicker(true)}
          >
            <Text style={styles(theme).pickerText}>
              {formatTime(endTime)}
            </Text>
            <Icon name="clock-outline" size={20} color={theme.textSecondary} />
          </TouchableOpacity>
        </View>

        {showEndTimePicker && (
          <CustomDatePicker
            visible={showEndTimePicker}
            date={endTime}
            mode="time"
            onConfirm={(selectedTime) => {
              setEndTime(selectedTime);
              setShowEndTimePicker(false);
            }}
            onCancel={() => setShowEndTimePicker(false)}
          />
        )}

        {/* Activity Detail */}
        <View style={styles(theme).inputGroup}>
          <Text style={styles(theme).label}>
            Activity Detail <Text style={styles(theme).required}>*</Text>
          </Text>
          <TextInput
            style={styles(theme).textInput}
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
        <View style={styles(theme).inputGroup}>
          <Text style={styles(theme).label}>
            Task Due Date <Text style={styles(theme).required}>*</Text>
          </Text>
          <TouchableOpacity
            style={styles(theme).pickerButton}
            onPress={() => setShowTaskDueDatePicker(true)}
          >
            <Text style={styles(theme).pickerText}>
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
            onConfirm={(selectedDate) => {
              setTaskDueDate(selectedDate);
              setShowTaskDueDatePicker(false);
            }}
            onCancel={() => setShowTaskDueDatePicker(false)}
          />
        )}

        {/* Open Camera Button */}
        <TouchableOpacity
          style={styles(theme).cameraButton}
          onPress={handleOpenCamera}
        >
          <Icon name="camera" size={20} color={theme.white} />
          <Text style={styles(theme).cameraButtonText}>
            {photoUri ? 'Retake Photo' : 'Open Camera'}
          </Text>
        </TouchableOpacity>

        {photoUri && (
          <View style={styles(theme).photoPreviewContainer}>
            <Image source={{ uri: photoUri }} style={styles(theme).photoThumbnail} />
            <View style={styles(theme).photoInfo}>
              <Icon name="check-circle" size={16} color={theme.success} />
              <Text style={styles(theme).photoText}>Photo captured successfully</Text>
            </View>
            <TouchableOpacity
              style={styles(theme).removePhotoButton}
              onPress={() => {
                setPhotoUri(null);
                Logger.info('🗑️ Photo removed');
              }}
            >
              <Icon name="close-circle" size={20} color={theme.danger || '#ef4444'} />
            </TouchableOpacity>
          </View>
        )}

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles(theme).submitButton, isSubmitting && styles(theme).submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <ActivityIndicator color={theme.white} />
          ) : (
            <Text style={styles(theme).submitButtonText}>Submit</Text>
          )}
        </TouchableOpacity>

        <View style={{ height: SPACING.xxl }} />
      </ScrollView>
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

export default NewAttendanceScreen;

