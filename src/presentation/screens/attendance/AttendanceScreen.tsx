import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  ScrollView,
  Alert,
  TextInput,
  ActivityIndicator,
  Platform,
  useColorScheme,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import DateTimePicker from '@react-native-community/datetimepicker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAppTheme } from '../../theme/useAppTheme';
import { SPACING } from '../../theme/spacing';
import { TYPOGRAPHY } from '../../theme/typography';
import { ColorScheme } from '../../theme/colors';
import { diContainer } from '../../../di/container';
import { GetActiveProjectUseCase } from '../../../core/usecases/project/GetActiveProjectUseCase';
import { CreateAttendanceUseCase } from '../../../core/usecases/attendance/CreateAttendanceUseCase';
import { GetTodayAttendanceUseCase } from '../../../core/usecases/attendance/GetTodayAttendanceUseCase';
import { Project } from '../../../core/entities/Project';
import { Attendance } from '../../../core/entities/Attendance';

const AttendanceScreen: React.FC = () => {
  const theme = useAppTheme();
  const colorScheme = useColorScheme();
  
  const [currentTime, setCurrentTime] = useState(new Date());
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [todayAttendance, setTodayAttendance] = useState<Attendance | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Form states
  const [activity, setActivity] = useState('');
  const [taskDueDate, setTaskDueDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  
  // Get use cases from DI
  const getActiveProjectUseCase = diContainer.get<GetActiveProjectUseCase>('GetActiveProjectUseCase');
  const createAttendanceUseCase = diContainer.get<CreateAttendanceUseCase>('CreateAttendanceUseCase');
  const getTodayAttendanceUseCase = diContainer.get<GetTodayAttendanceUseCase>('GetTodayAttendanceUseCase');

  useEffect(() => {
    loadData();
    
    // Update clock every second
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      
      // Force clear old attendance data first using correct storage key
      const storedData = await AsyncStorage.getItem('@today_attendance');
      if (storedData) {
        const attendance = JSON.parse(storedData);
        const now = new Date();
        const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
        
        console.log('Checking attendance date:', {
          stored: attendance.attendanceDateTaskReceived,
          today: today,
          match: attendance.attendanceDateTaskReceived === today
        });
        
        if (attendance.attendanceDateTaskReceived !== today) {
          console.log('Clearing old attendance data from:', attendance.attendanceDateTaskReceived);
          await AsyncStorage.removeItem('@today_attendance');
        }
      }
      
      // Load active project
      const project = await getActiveProjectUseCase.execute();
      setActiveProject(project);
      
      if (!project) {
        Alert.alert('No Active Project', 'You need an active project to submit attendance.');
      }
      
      // Load today's attendance if exists
      const attendance = await getTodayAttendanceUseCase.execute();
      console.log('Loaded today attendance:', attendance);
      setTodayAttendance(attendance);
      
    } catch (error: any) {
      console.error('Failed to load data:', error);
      Alert.alert('Error', error.message || 'Failed to load attendance data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCheckIn = async () => {
    if (!activeProject) {
      Alert.alert('Error', 'No active project found. Please contact your administrator.');
      return;
    }

    if (!activity.trim()) {
      Alert.alert('Error', 'Please enter your activity description');
      return;
    }

    // Validate task due date - cannot be in the future
    const now = new Date();
    now.setHours(23, 59, 59, 999); // Set to end of today for comparison
    const selectedDueDate = new Date(taskDueDate);
    
    if (selectedDueDate > now) {
      Alert.alert('Invalid Date', 'Task Due Date cannot be in the future. Please select today or a past date.');
      return;
    }

    try {
      setIsSubmitting(true);
      
      const currentDate = new Date();
      // Use local date to avoid timezone issues
      const today = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}`;
      const currentTimeStr = currentDate.toTimeString().split(' ')[0]; // HH:mm:ss
      const dueDateStr = taskDueDate.toISOString().split('T')[0];
      
      await createAttendanceUseCase.execute({
        attendanceDateTaskReceived: today,
        attendanceStartTime: currentTimeStr,
        attendanceEndTime: currentTimeStr, // Same as start for check-in
        attendanceActivity: activity,
        attendanceTaskDueDate: dueDateStr,
        projectId: activeProject.id,
      });
      
      Alert.alert('Success', 'Check-in successful!');
      
      // Reload data
      await loadData();
      
      // Clear form
      setActivity('');
      setTaskDueDate(new Date());
      
    } catch (error: any) {
      console.error('Check-in failed:', error);
      Alert.alert('Error', error.message || 'Failed to check in');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCheckOut = async () => {
    if (!todayAttendance) {
      Alert.alert('Error', 'No check-in record found for today');
      return;
    }

    if (!activity.trim()) {
      Alert.alert('Error', 'Please enter your activity description');
      return;
    }

    try {
      setIsSubmitting(true);
      
      const now = new Date();
      const currentTimeStr = now.toTimeString().split(' ')[0]; // HH:mm:ss
      
      // Create new attendance for check-out
      await createAttendanceUseCase.execute({
        attendanceDateTaskReceived: todayAttendance.attendanceDateTaskReceived,
        attendanceStartTime: todayAttendance.attendanceStartTime,
        attendanceEndTime: currentTimeStr,
        attendanceActivity: activity,
        attendanceTaskDueDate: todayAttendance.attendanceTaskDueDate,
        projectId: todayAttendance.projectId,
      });
      
      Alert.alert('Success', 'Check-out successful!');
      
      // Reload data
      await loadData();
      
      // Clear form
      setActivity('');
      
    } catch (error: any) {
      console.error('Check-out failed:', error);
      Alert.alert('Error', error.message || 'Failed to check out');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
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
      <StatusBar 
        barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'} 
      />
      
      <ScrollView style={styles(theme).scrollView}>
        {/* Clock Section */}
        <View style={styles(theme).clockSection}>
          <Icon name="clock-outline" size={60} color={theme.primaryBlue} />
          <Text style={styles(theme).timeText}>{formatTime(currentTime)}</Text>
          <Text style={styles(theme).dateText}>{formatDate(currentTime)}</Text>
        </View>

        {/* Project Info */}
        {activeProject && (
          <View style={styles(theme).projectCard}>
            <View style={styles(theme).projectHeader}>
              <Icon name="briefcase" size={24} color={theme.primaryBlue} />
              <Text style={styles(theme).projectTitle}>Active Project</Text>
            </View>
            <Text style={styles(theme).projectName}>{activeProject.name}</Text>
            {activeProject.description && (
              <Text style={styles(theme).projectDescription}>{activeProject.description}</Text>
            )}
          </View>
        )}

        {/* Status Card */}
        <View style={styles(theme).statusCard}>
          <View style={styles(theme).statusHeader}>
            <Icon 
              name={todayAttendance ? "check-circle" : "clock-alert"} 
              size={24} 
              color={todayAttendance ? theme.success : theme.warning} 
            />
            <Text style={styles(theme).statusTitle}>Today's Status</Text>
          </View>
          
          {todayAttendance ? (
            <>
              <View style={styles(theme).statusRow}>
                <Text style={styles(theme).statusLabel}>Check In:</Text>
                <Text style={styles(theme).statusValue}>{todayAttendance.attendanceStartTime}</Text>
              </View>
              {todayAttendance.attendanceEndTime && (
                <View style={styles(theme).statusRow}>
                  <Text style={styles(theme).statusLabel}>Check Out:</Text>
                  <Text style={styles(theme).statusValue}>{todayAttendance.attendanceEndTime}</Text>
                </View>
              )}
              <View style={styles(theme).statusRow}>
                <Text style={styles(theme).statusLabel}>Activity:</Text>
                <Text style={styles(theme).statusValue}>{todayAttendance.attendanceActivity}</Text>
              </View>
              <View style={styles(theme).statusRow}>
                <Text style={styles(theme).statusLabel}>Date:</Text>
                <Text style={styles(theme).statusValue}>{todayAttendance.attendanceDateTaskReceived}</Text>
              </View>
              <TouchableOpacity 
                style={styles(theme).clearButton}
                onPress={async () => {
                  await AsyncStorage.removeItem('@today_attendance');
                  Alert.alert('Success', 'Attendance data cleared');
                  await loadData();
                }}
              >
                <Text style={styles(theme).clearButtonText}>Clear Old Data (Debug)</Text>
              </TouchableOpacity>
            </>
          ) : (
            <Text style={styles(theme).noStatusText}>No attendance recorded today</Text>
          )}
        </View>

        {/* Form Section */}
        <View style={styles(theme).formCard}>
          <Text style={styles(theme).formTitle}>
            {todayAttendance ? 'Check Out' : 'Check In'}
          </Text>
          
          <View style={styles(theme).inputContainer}>
            <Text style={styles(theme).inputLabel}>
              Activity Description <Text style={styles(theme).required}>*</Text>
            </Text>
            <TextInput
              style={styles(theme).textArea}
              placeholder="Describe your activity..."
              placeholderTextColor={theme.textSecondary}
              value={activity}
              onChangeText={setActivity}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>

          {!todayAttendance && (
            <View style={styles(theme).inputContainer}>
              <Text style={styles(theme).inputLabel}>
                Task Due Date <Text style={styles(theme).required}>*</Text>
              </Text>
              <TouchableOpacity 
                style={styles(theme).dateInput}
                onPress={() => setShowDatePicker(true)}
              >
                <Icon name="calendar" size={20} color={theme.primaryBlue} />
                <Text style={styles(theme).dateInputText}>{taskDueDate.toLocaleDateString()}</Text>
              </TouchableOpacity>
              
              {showDatePicker && (
                <DateTimePicker
                  value={taskDueDate}
                  mode="date"
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  maximumDate={new Date()} // Prevent selecting future dates
                  onChange={(event, selectedDate) => {
                    setShowDatePicker(Platform.OS === 'ios');
                    if (selectedDate && event.type !== 'dismissed') {
                      // Ensure selected date is not in the future
                      const now = new Date();
                      now.setHours(23, 59, 59, 999); // End of today
                      const selected = new Date(selectedDate);
                      
                      if (selected <= now) {
                        setTaskDueDate(selectedDate);
                      } else {
                        Alert.alert('Invalid Date', 'Task Due Date cannot be in the future. Please select today or a past date.');
                        // Reset to today if future date was somehow selected
                        setTaskDueDate(new Date());
                      }
                    }
                  }}
                />
              )}
            </View>
          )}

          <TouchableOpacity 
            style={[
              styles(theme).submitButton,
              (!activeProject || isSubmitting) && styles(theme).submitButtonDisabled
            ]}
            onPress={todayAttendance ? handleCheckOut : handleCheckIn}
            disabled={!activeProject || isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color={theme.white} />
            ) : (
              <>
                <Icon 
                  name={todayAttendance ? "logout" : "login"} 
                  size={24} 
                  color={theme.white} 
                />
                <Text style={styles(theme).submitButtonText}>
                  {todayAttendance ? 'Check Out' : 'Check In'}
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = (theme: ColorScheme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    ...TYPOGRAPHY.body,
    color: theme.textSecondary,
    marginTop: SPACING.md,
  },
  scrollView: {
    flex: 1,
  },
  clockSection: {
    backgroundColor: theme.backgroundCard,
    padding: SPACING.xl,
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  timeText: {
    ...TYPOGRAPHY.h1,
    fontSize: 48,
    color: theme.text,
    fontWeight: '700',
    marginTop: SPACING.md,
  },
  dateText: {
    ...TYPOGRAPHY.body,
    color: theme.textSecondary,
    marginTop: SPACING.xs,
  },
  projectCard: {
    backgroundColor: theme.backgroundCard,
    padding: SPACING.md,
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.md,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: theme.primaryBlue,
  },
  projectHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  projectTitle: {
    ...TYPOGRAPHY.caption,
    color: theme.textSecondary,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  projectName: {
    ...TYPOGRAPHY.h3,
    color: theme.text,
    fontWeight: '700',
  },
  projectDescription: {
    ...TYPOGRAPHY.caption,
    color: theme.textSecondary,
    marginTop: SPACING.xs,
  },
  statusCard: {
    backgroundColor: theme.backgroundCard,
    padding: SPACING.md,
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.md,
    borderRadius: 12,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  statusTitle: {
    ...TYPOGRAPHY.body,
    color: theme.text,
    fontWeight: '600',
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  statusLabel: {
    ...TYPOGRAPHY.body,
    color: theme.textSecondary,
  },
  statusValue: {
    ...TYPOGRAPHY.body,
    color: theme.text,
    fontWeight: '600',
  },
  noStatusText: {
    ...TYPOGRAPHY.body,
    color: theme.textSecondary,
    fontStyle: 'italic',
    textAlign: 'center',
  },
  formCard: {
    backgroundColor: theme.backgroundCard,
    padding: SPACING.md,
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.xl,
    borderRadius: 12,
  },
  formTitle: {
    ...TYPOGRAPHY.h3,
    color: theme.text,
    fontWeight: '700',
    marginBottom: SPACING.md,
  },
  inputContainer: {
    marginBottom: SPACING.md,
  },
  inputLabel: {
    ...TYPOGRAPHY.caption,
    color: theme.text,
    fontWeight: '600',
    marginBottom: SPACING.xs,
  },
  required: {
    color: '#FF0000',
    fontWeight: 'bold',
  },
  textArea: {
    ...TYPOGRAPHY.body,
    backgroundColor: theme.background,
    borderRadius: 8,
    padding: SPACING.sm,
    color: theme.text,
    minHeight: 100,
    borderWidth: 1,
    borderColor: theme.border,
  },
  dateInput: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: theme.background,
    borderRadius: 8,
    padding: SPACING.sm,
    borderWidth: 1,
    borderColor: theme.border,
  },
  dateInputText: {
    ...TYPOGRAPHY.body,
    color: theme.text,
  },
  submitButton: {
    backgroundColor: theme.primaryBlue,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    padding: SPACING.md,
    borderRadius: 8,
    marginTop: SPACING.md,
  },
  submitButtonDisabled: {
    backgroundColor: theme.textSecondary,
    opacity: 0.5,
  },
  submitButtonText: {
    ...TYPOGRAPHY.body,
    color: theme.white,
    fontWeight: '700',
  },
  clearButton: {
    backgroundColor: theme.error,
    padding: SPACING.sm,
    borderRadius: 8,
    marginTop: SPACING.sm,
    alignItems: 'center',
  },
  clearButtonText: {
    ...TYPOGRAPHY.caption,
    color: theme.white,
    fontWeight: '600',
  },
});

export default AttendanceScreen;

