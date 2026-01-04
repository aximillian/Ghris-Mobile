import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  useColorScheme,
  ScrollView,
  RefreshControl,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { User } from '../../../core/entities/User';
import { Attendance } from '../../../core/entities/Attendance';
import { DashboardSummary } from '../../../core/entities/Dashboard';
import { diContainer } from '../../../di/container';
import { AuthRepository } from '../../../data/repositories/AuthRepository';
import { GetTodayAttendanceUseCase } from '../../../core/usecases/attendance/GetTodayAttendanceUseCase';
import { GetDashboardSummaryUseCase } from '../../../core/usecases/dashboard/GetDashboardSummaryUseCase';
import { useAppTheme } from '../../theme/useAppTheme';
import { SPACING } from '../../theme/spacing';
import { TYPOGRAPHY } from '../../theme/typography';
import { RootStackParamList } from '../../navigation/types';
import { getStatusBadgeConfig, getStatusBadgeStyles } from '../../../shared/utils/StatusBadgeHelper';

type HomeNavigationProp = StackNavigationProp<RootStackParamList>;

const HomeScreen: React.FC = () => {
  const theme = useAppTheme();
  const colorScheme = useColorScheme();
  const navigation = useNavigation<HomeNavigationProp>();
  
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [todayAttendance, setTodayAttendance] = useState<Attendance | null>(null);
  const [dashboardStats, setDashboardStats] = useState<DashboardSummary>({
    attendanceApprovedLead: 0,
    reimbursementApprovedHR: 0,
    leaveApprovedHR: 0,
  });
  const [pendingAttendance, setPendingAttendance] = useState<any[]>([]);
  const [pendingReimbursement, setPendingReimbursement] = useState<any[]>([]);
  const [pendingLeave, setPendingLeave] = useState<any[]>([]);

  // Get Repository from DI container
  const authRepository = diContainer.get<AuthRepository>('AuthRepository');
  const getTodayAttendanceUseCase = diContainer.get<GetTodayAttendanceUseCase>('GetTodayAttendanceUseCase');
  const getDashboardSummaryUseCase = diContainer.get<GetDashboardSummaryUseCase>('GetDashboardSummaryUseCase');

  useEffect(() => {
    loadUserData();
  }, []);

  // Reload attendance data and dashboard stats when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      loadTodayAttendance();
      loadDashboardStats();
    }, [])
  );

  const loadTodayAttendance = async () => {
    try {
      const attendance = await getTodayAttendanceUseCase.execute();
      setTodayAttendance(attendance);
    } catch (error) {
      console.log('No attendance today or failed to load:', error);
      setTodayAttendance(null);
    }
  };

  const loadDashboardStats = async () => {
    try {
      const dashboard = await getDashboardSummaryUseCase.execute();
      setDashboardStats(dashboard.summary);
      setPendingAttendance(dashboard.attendance || []);
      setPendingReimbursement(dashboard.reimbursement || []);
      setPendingLeave(dashboard.leave || []);
    } catch (error) {
      console.error('Failed to load dashboard stats:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([loadTodayAttendance(), loadDashboardStats()]);
    setRefreshing(false);
  };

  const loadUserData = async () => {
    try {
      const currentUser = await authRepository.getCurrentUser();
      setUser(currentUser);
      
      // Load today's attendance and dashboard stats
      try {
        const [attendance, dashboard] = await Promise.all([
          getTodayAttendanceUseCase.execute().catch(() => null),
          getDashboardSummaryUseCase.execute().catch(() => null),
        ]);
        
        setTodayAttendance(attendance);
        if (dashboard) {
          setDashboardStats(dashboard.summary);
          setPendingAttendance(dashboard.attendance || []);
          setPendingReimbursement(dashboard.reimbursement || []);
          setPendingLeave(dashboard.leave || []);
        }
      } catch (error) {
        console.log('Failed to load attendance or dashboard data:', error);
      }
    } catch (error) {
      console.error('Failed to load user data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkAttendance = () => {
    // Check if attendance exists for today
    if (todayAttendance) {
      const status = todayAttendance.approvalStatus?.toLowerCase();
      
      // If approved by lead or HR, cannot create new attendance today
      if (status?.includes('approved')) {
        Alert.alert(
          'Already Submitted',
          'You have already submitted attendance for today and it has been approved. You cannot submit again today.',
          [{ text: 'OK' }]
        );
        return;
      }
      
      // If pending, show message
      if (status?.includes('pending')) {
        Alert.alert(
          'Pending Approval',
          'Your attendance for today is pending approval. Please wait for approval before submitting again.',
          [{ text: 'OK' }]
        );
        return;
      }
      
      // If rejected, user can create new attendance (continue to navigation)
    }
    
    // Navigate to attendance screen
    navigation.navigate('NewAttendance');
  };

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              setIsLoading(true);
              await authRepository.logout();
              await new Promise(resolve => setTimeout(resolve, 100));
              navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
            } catch (error) {
              setIsLoading(false);
              Alert.alert('Error', 'Logout failed. Please try again.');
            }
          },
        },
      ]
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles(theme).container}>
        <View style={styles(theme).loadingContainer}>
          <ActivityIndicator size="large" color={theme.primaryBlue} />
          <Text style={styles(theme).loadingText}>Memuat data...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles(theme).container}>
      <StatusBar 
        barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'} 
        backgroundColor={theme.primaryBlue} 
      />
      
      {/* Header */}
      <View style={styles(theme).header}>
        <View style={styles(theme).headerContent}>
          <View style={styles(theme).userInfo}>
            <View style={styles(theme).avatarContainer}>
              <Icon name="account-circle" size={56} color={theme.white} />
            </View>
            <View style={styles(theme).userTextContainer}>
              <Text style={styles(theme).greeting}>Welcome back,</Text>
              <Text style={styles(theme).username} numberOfLines={1}>
                {user?.name || 'User'}
              </Text>
              <Text style={styles(theme).email} numberOfLines={1}>
                {user?.email || '-'}
              </Text>
              <View style={styles(theme).roleBadge}>
                <Text style={styles(theme).roleText}>
                  {user?.roleName || 'No Role'}
                </Text>
              </View>
            </View>
          </View>
          <TouchableOpacity 
            onPress={handleLogout} 
            style={styles(theme).settingsButton}
          >
            <Icon name="logout" size={22} color={theme.white} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Main Content */}
      <ScrollView 
        style={styles(theme).content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[theme.primaryBlue]}
            tintColor={theme.primaryBlue}
          />
        }
      >
        {/* Stats Overview */}
        <View style={styles(theme).statsContainer}>
          <Text style={styles(theme).sectionTitle}>My Approvals</Text>
          
          <View style={styles(theme).statsGrid}>
            <View style={[styles(theme).statCard, styles(theme).statCardOrange]}>
              <Icon name="calendar-check" size={32} color={theme.primaryBlue} />
              <Text style={styles(theme).statNumber}>{dashboardStats.attendanceApprovedLead}</Text>
              <Text style={styles(theme).statLabel}>Attendance</Text>
            </View>

            <View style={[styles(theme).statCard, styles(theme).statCardYellow]}>
              <Icon name="file-document-outline" size={32} color={theme.warning} />
              <Text style={styles(theme).statNumber}>{dashboardStats.leaveApprovedHR}</Text>
              <Text style={styles(theme).statLabel}>Leave</Text>
            </View>

            <View style={[styles(theme).statCard, styles(theme).statCardGreen]}>
              <Icon name="receipt" size={32} color={theme.success} />
              <Text style={styles(theme).statNumber}>{dashboardStats.reimbursementApprovedHR}</Text>
              <Text style={styles(theme).statLabel}>Reimburse</Text>
            </View>
          </View>
        </View>

        {/* Pending Attendance */}
        {pendingAttendance.length > 0 && (
          <View style={styles(theme).listContainer}>
            <View style={styles(theme).listHeader}>
              <Icon name="calendar-check" size={24} color={theme.primaryBlue} />
              <Text style={styles(theme).listTitle}>My Attendance</Text>
            </View>
            {pendingAttendance.map((item, index) => {
              const statusConfig = getStatusBadgeConfig(item.ApprovalStatus, styles(theme));
              return (
                <View key={item.AttendanceId || index} style={styles(theme).listItem}>
                  <View style={styles(theme).listItemIconContainer}>
                    <Icon name="clock-outline" size={20} color={theme.primaryBlue} />
                  </View>
                  <View style={styles(theme).listItemContent}>
                    <Text style={styles(theme).listItemTitle}>{item.AttendanceActivity}</Text>
                    <Text style={styles(theme).listItemSubtitle}>
                      {item.project?.ProjectName || 'Project'}
                    </Text>
                    <Text style={styles(theme).listItemDate}>
                      {new Date(item.AttendanceDateTaskReceived).toLocaleDateString('id-ID')}
                    </Text>
                  </View>
                  <View style={[styles(theme).statusBadge, statusConfig.style]}>
                    <Text style={statusConfig.textStyle}>{statusConfig.text}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* Pending Reimbursement */}
        {pendingReimbursement.length > 0 && (
          <View style={styles(theme).listContainer}>
            <View style={styles(theme).listHeader}>
              <Icon name="receipt" size={24} color={theme.success} />
              <Text style={styles(theme).listTitle}>My Reimbursement</Text>
            </View>
            {pendingReimbursement.map((item, index) => {
              const statusConfig = getStatusBadgeConfig(item.ApprovalStatus, styles(theme));
              return (
                <View key={item.ReimbursesId || index} style={styles(theme).listItem}>
                  <View style={styles(theme).listItemIconContainer}>
                    <Icon name="cash" size={20} color={theme.success} />
                  </View>
                  <View style={styles(theme).listItemContent}>
                    <Text style={styles(theme).listItemTitle}>
                      Rp {parseFloat(item.TotalReimbursesAmount).toLocaleString('id-ID')}
                    </Text>
                    <Text style={styles(theme).listItemSubtitle}>
                      {item.project?.ProjectName || 'Project'}
                    </Text>
                    <Text style={styles(theme).listItemDate}>
                      {new Date(item.createdAt).toLocaleDateString('id-ID')}
                    </Text>
                  </View>
                  <View style={[styles(theme).statusBadge, statusConfig.style]}>
                    <Text style={statusConfig.textStyle}>{statusConfig.text}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* Pending Leave */}
        {pendingLeave.length > 0 && (
          <View style={styles(theme).listContainer}>
            <View style={styles(theme).listHeader}>
              <Icon name="file-document-outline" size={24} color={theme.warning} />
              <Text style={styles(theme).listTitle}>My Leave</Text>
            </View>
            {pendingLeave.map((item, index) => {
              const statusConfig = getStatusBadgeConfig(item.ApprovalStatus, styles(theme));
              return (
                <View key={item.LeaveRequestId || index} style={styles(theme).listItem}>
                  <View style={styles(theme).listItemIconContainer}>
                    <Icon name="calendar-remove" size={20} color={theme.warning} />
                  </View>
                  <View style={styles(theme).listItemContent}>
                    <Text style={styles(theme).listItemTitle}>{item.LeaveRequestReason}</Text>
                    <Text style={styles(theme).listItemSubtitle}>
                      {item.project?.ProjectName || 'Project'}
                    </Text>
                    <Text style={styles(theme).listItemDate}>
                      {new Date(item.LeaveRequestStart).toLocaleDateString('id-ID')} - {new Date(item.LeaveRequestEnd).toLocaleDateString('id-ID')}
                    </Text>
                  </View>
                  <View style={[styles(theme).statusBadge, statusConfig.style]}>
                    <Text style={statusConfig.textStyle}>{statusConfig.text}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* Empty State */}
        {pendingAttendance.length === 0 && pendingReimbursement.length === 0 && pendingLeave.length === 0 && (
          <View style={styles(theme).emptyStateContainer}>
            <Icon name="check-circle-outline" size={64} color={theme.textMuted} />
            <Text style={styles(theme).emptyStateTitle}>All Clear!</Text>
            <Text style={styles(theme).emptyStateMessage}>
              You have no pending requests at the moment
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = (theme: ColorScheme) => 
  StyleSheet.create({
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
    header: {
      backgroundColor: theme.primaryBlue,
      paddingTop: SPACING.md,
      paddingBottom: SPACING.lg,
      paddingHorizontal: SPACING.lg,
      elevation: 4,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 6,
    },
    headerContent: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    userInfo: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
      paddingRight: SPACING.sm,
    },
    avatarContainer: {
      marginRight: SPACING.sm,
    },
    userTextContainer: {
      flex: 1,
    },
    greeting: {
      fontSize: 12,
      color: 'rgba(255, 255, 255, 0.8)',
      fontWeight: '400',
      marginBottom: 2,
    },
    username: {
      ...TYPOGRAPHY.h3,
      color: theme.white,
      fontWeight: '700',
      marginBottom: 2,
    },
    email: {
      fontSize: 12,
      color: 'rgba(255, 255, 255, 0.85)',
      fontWeight: '400',
      marginBottom: 4,
    },
    roleBadge: {
      backgroundColor: 'rgba(255, 255, 255, 0.2)',
      paddingHorizontal: SPACING.sm,
      paddingVertical: 2,
      borderRadius: 12,
      alignSelf: 'flex-start',
    },
    roleText: {
      fontSize: 11,
      color: theme.white,
      fontWeight: '600',
    },
    settingsButton: {
      backgroundColor: 'rgba(255, 255, 255, 0.2)',
      width: 40,
      height: 40,
      borderRadius: 20,
      justifyContent: 'center',
      alignItems: 'center',
    },
    content: {
      flex: 1,
    },
    statsContainer: {
      paddingHorizontal: SPACING.lg,
      paddingTop: SPACING.xl,
      paddingBottom: SPACING.md,
    },
    statsGrid: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: SPACING.sm,
    },
    statCard: {
      flex: 1,
      borderRadius: 16,
      padding: SPACING.md,
      alignItems: 'center',
      elevation: 2,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    statNumber: {
      ...TYPOGRAPHY.h1,
      fontWeight: '700',
      color: theme.text,
      marginTop: SPACING.xs,
    },
    statLabel: {
      ...TYPOGRAPHY.caption,
      color: theme.textSecondary,
      marginTop: SPACING.xs,
      textAlign: 'center',
    },
    statCardOrange: {
      backgroundColor: theme.text === '#FFFFFF' ? '#3D2817' : '#FFE8D6',
    },
    statCardYellow: {
      backgroundColor: theme.text === '#FFFFFF' ? '#3D3617' : '#FFF9C4',
    },
    statCardGreen: {
      backgroundColor: theme.text === '#FFFFFF' ? '#1A2E1A' : '#E8F5E9',
    },
    listContainer: {
      paddingHorizontal: SPACING.lg,
      paddingTop: SPACING.md,
      paddingBottom: SPACING.md,
    },
    listHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: SPACING.md,
      gap: SPACING.sm,
    },
    listTitle: {
      ...TYPOGRAPHY.h3,
      fontWeight: '700',
      color: theme.text,
    },
    listItem: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.backgroundCard,
      borderRadius: 12,
      padding: SPACING.md,
      marginBottom: SPACING.sm,
      elevation: 2,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.08,
      shadowRadius: 4,
    },
    listItemIconContainer: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: theme.text === '#FFFFFF' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: SPACING.md,
    },
    listItemContent: {
      flex: 1,
    },
    listItemTitle: {
      ...TYPOGRAPHY.body,
      fontWeight: '600',
      color: theme.text,
      marginBottom: 4,
    },
    listItemSubtitle: {
      ...TYPOGRAPHY.caption,
      color: theme.textSecondary,
      marginBottom: 2,
    },
    listItemDate: {
      ...TYPOGRAPHY.caption,
      fontSize: 11,
      color: theme.textMuted,
    },
    statusBadge: {
      paddingHorizontal: SPACING.sm,
      paddingVertical: 4,
      borderRadius: 8,
      marginLeft: SPACING.sm,
    },
    ...getStatusBadgeStyles(theme),
    emptyStateContainer: {
      alignItems: 'center',
      paddingVertical: SPACING.xxl * 2,
      paddingHorizontal: SPACING.lg,
    },
    emptyStateTitle: {
      ...TYPOGRAPHY.h2,
      fontWeight: '700',
      color: theme.text,
      marginTop: SPACING.lg,
      marginBottom: SPACING.sm,
    },
    emptyStateMessage: {
      ...TYPOGRAPHY.body,
      color: theme.textSecondary,
      textAlign: 'center',
      lineHeight: 22,
    },
  });

export default HomeScreen;

