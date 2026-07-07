import React, {useState, useEffect, useMemo} from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  RefreshControl,
  Image,
} from 'react-native';
import ConfirmModal from '../../components/common/ConfirmModal';
import {useDialog} from '../../hooks/useDialog';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useNavigation, useFocusEffect} from '@react-navigation/native';
import {diContainer} from '../../../di/container';
import {useAppTheme} from '../../theme/useAppTheme';
import {SPACING} from '../../theme/spacing';
import {TYPOGRAPHY} from '../../theme/typography';
import {API_CONFIG} from '../../../shared/constants/ApiConstants';
import {
  getStatusBadgeConfig,
  getStatusBadgeStyles,
} from '../../../shared/utils/StatusBadgeHelper';
import {useThemeMode} from '../../theme/ThemeContext';

const HomeScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => styles(theme), [theme]);
  const {mode} = useThemeMode();
  const navigation = useNavigation();
  const {dialogProps, show} = useDialog();

  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [dashboardStats, setDashboardStats] = useState({
    attendanceApprovedLead: 0,
    reimbursementApprovedHR: 0,
    leaveApprovedHR: 0,
  });
  const [pendingAttendance, setPendingAttendance] = useState([]);
  const [pendingReimbursement, setPendingReimbursement] = useState([]);
  const [pendingLeave, setPendingLeave] = useState([]);

  // Get Repository from DI container
  const authRepository = useMemo(() => diContainer.get('AuthRepository'), []);
  const getTodayAttendanceUseCase = useMemo(
    () => diContainer.get('GetTodayAttendanceUseCase'),
    [],
  );
  const getDashboardSummaryUseCase = useMemo(
    () => diContainer.get('GetDashboardSummaryUseCase'),
    [],
  );

  useEffect(() => {
    loadUserData();
  }, []);

  // Reload attendance data and dashboard stats when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      loadTodayAttendance();
      loadDashboardStats();
    }, []),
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

      if (status?.includes('approved')) {
        show({
          type: 'info',
          variant: 'info',
          title: 'Already Submitted',
          message: "Today's attendance has already been approved. You cannot submit again today.",
        });
        return;
      }

      if (status?.includes('pending')) {
        show({
          type: 'info',
          variant: 'warning',
          title: 'Pending Approval',
          message: "Today's attendance is awaiting approval. Please wait before submitting again.",
        });
        return;
      }

      // If rejected, user can create new attendance (continue to navigation)
    }

    // Navigate to attendance screen
    navigation.navigate('NewAttendance');
  };

  const handleLogout = () => {
    show({
      type: 'confirm',
      variant: 'logout',
      title: 'Logout',
      message: 'Are you sure you want to sign out of the app?',
      confirmText: 'Logout',
      confirmVariant: 'destructive',
      onConfirm: async () => {
        try {
          setIsLoading(true);
          await authRepository.logout();
          await new Promise(resolve => setTimeout(resolve, 100));
          navigation.reset({index: 0, routes: [{name: 'Login'}]});
        } catch (error) {
          setIsLoading(false);
          show({
            type: 'info',
            variant: 'error',
            title: 'Logout Failed',
            message: 'An error occurred. Please try again.',
          });
        }
      },
    });
  };

  if (isLoading) {
    return (
      <SafeAreaView style={s.container}>
        <View style={s.loadingContainer}>
          <ActivityIndicator size="large" color={theme.primaryBlue} />
          <Text style={s.loadingText}>Loading data...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.container}>
      <StatusBar
        barStyle={mode === 'dark' ? 'light-content' : 'dark-content'}
        backgroundColor={theme.primaryBlue}
      />

      {/* Header */}
      <View style={s.header}>
        <View style={s.headerContent}>
          <View style={s.userInfo}>
            <View style={s.avatarContainer}>
              {user?.profilePhoto ? (
                <Image
                  source={{uri: `${API_CONFIG.baseUrl}${user.profilePhoto}`}}
                  style={s.avatarImage}
                />
              ) : (
                <Icon
                  name="account-circle"
                  size={56}
                  color={theme.iconOnPrimary}
                />
              )}
            </View>
            <View style={s.userTextContainer}>
              <Text style={s.greeting}>Welcome back,</Text>
              <Text style={s.username} numberOfLines={1}>
                {user?.name || 'User'}
              </Text>
              <Text style={s.email} numberOfLines={1}>
                {user?.email || '-'}
              </Text>
              <View style={s.roleBadge}>
                <Text style={s.roleText}>{user?.roleName || 'No Role'}</Text>
              </View>
            </View>
          </View>
          <TouchableOpacity onPress={handleLogout} style={s.settingsButton}>
            <Icon name="logout" size={22} color={theme.iconOnPrimary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Main Content */}
      <ScrollView
        style={s.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[theme.primaryBlue]}
            tintColor={theme.primaryBlue}
          />
        }>
        {/* Stats Overview */}
        <View style={s.statsContainer}>
          <View style={s.statsGrid}>
            <View style={[s.statCard, s.statCardOrange]}>
              <Icon name="calendar-check" size={32} color={theme.primaryBlue} />
              <Text style={s.statNumber}>
                {dashboardStats.attendanceApprovedLead}
              </Text>
              <Text style={s.statLabel}>Attendance</Text>
            </View>

            <View style={[s.statCard, s.statCardYellow]}>
              <Icon
                name="file-document-outline"
                size={32}
                color={theme.warning}
              />

              <Text style={s.statNumber}>{dashboardStats.leaveApprovedHR}</Text>
              <Text style={s.statLabel}>Leave</Text>
            </View>

            <View style={[s.statCard, s.statCardGreen]}>
              <Icon name="receipt" size={32} color={theme.success} />
              <Text style={s.statNumber}>
                {dashboardStats.reimbursementApprovedHR}
              </Text>
              <Text style={s.statLabel}>Reimburse</Text>
            </View>
          </View>
        </View>

        {/* Pending Attendance */}
        {pendingAttendance.length > 0 && (
          <View style={s.listContainer}>
            <View style={s.listHeader}>
              <Text style={s.listTitle}>My Attendance</Text>
            </View>
            {pendingAttendance.map((item, index) => {
              const statusConfig = getStatusBadgeConfig(item.ApprovalStatus, s);
              const formatTime = timeString => {
                const [hours, minutes] = timeString.split(':');
                const hour = parseInt(hours);
                const ampm = hour >= 12 ? 'PM' : 'AM';
                const displayHour = hour % 12 || 12;
                return `${displayHour}:${minutes} ${ampm}`;
              };

              return (
                <TouchableOpacity
                  key={item.AttendanceId || index}
                  style={s.listItem}
                  onPress={() =>
                    navigation.navigate('AttendanceDetail', {
                      attendanceId: item.AttendanceId,
                    })
                  }>
                  <View style={s.listItemIconContainer}>
                    <Icon
                      name="calendar"
                      size={24}
                      color={theme.iconOnPrimary}
                    />
                  </View>
                  <View style={s.listItemContent}>
                    <View style={s.listItemHeader}>
                      <Text style={s.listItemDate}>
                        {new Date(
                          item.AttendanceDateTaskReceived,
                        ).toLocaleDateString('id-ID', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </Text>
                      {item.ApprovalStatus && (
                        <View style={[s.statusBadge, statusConfig.style]}>
                          <Text style={statusConfig.textStyle}>
                            {statusConfig.text}
                          </Text>
                        </View>
                      )}
                    </View>
                    <Text style={s.listItemTime}>
                      {formatTime(item.AttendanceStartTime)} -{' '}
                      {item.AttendanceEndTime
                        ? formatTime(item.AttendanceEndTime)
                        : '-'}
                    </Text>
                    {item.project?.ProjectName && (
                      <Text style={s.listItemProject} numberOfLines={1}>
                        {item.project.ProjectName}
                      </Text>
                    )}
                    {item.AttendanceActivity && (
                      <Text style={s.listItemActivity} numberOfLines={2}>
                        {item.AttendanceActivity}
                      </Text>
                    )}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* Pending Reimbursement */}
        {pendingReimbursement.length > 0 && (
          <View style={s.listContainer}>
            <View style={s.listHeader}>
              <Text style={s.listTitle}>My Reimbursement</Text>
            </View>
            {pendingReimbursement.map((item, index) => {
              const statusConfig = getStatusBadgeConfig(item.ApprovalStatus, s);
              return (
                <View key={item.ReimbursesId || index} style={s.listItem}>
                  <View style={s.listItemIconContainer}>
                    <Icon name="cash" size={20} color={theme.success} />
                  </View>
                  <View style={s.listItemContent}>
                    <Text style={s.listItemTitle}>
                      Rp{' '}
                      {parseFloat(item.TotalReimbursesAmount).toLocaleString(
                        'id-ID',
                      )}
                    </Text>
                    <Text style={s.listItemSubtitle}>
                      {item.project?.ProjectName || 'Project'}
                    </Text>
                    <Text style={s.listItemDate}>
                      {new Date(item.createdAt).toLocaleDateString('id-ID')}
                    </Text>
                  </View>
                  <View style={[s.statusBadge, statusConfig.style]}>
                    <Text style={statusConfig.textStyle}>
                      {statusConfig.text}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* Pending Leave */}
        {pendingLeave.length > 0 && (
          <View style={s.listContainer}>
            <View style={s.listHeader}>
              <Text style={s.listTitle}>My Leave</Text>
            </View>
            {pendingLeave.map((item, index) => {
              const statusConfig = getStatusBadgeConfig(item.ApprovalStatus, s);
              return (
                <View key={item.LeaveRequestId || index} style={s.listItem}>
                  <View style={s.listItemIconContainer}>
                    <Icon
                      name="calendar-remove"
                      size={20}
                      color={theme.warning}
                    />
                  </View>
                  <View style={s.listItemContent}>
                    <Text style={s.listItemTitle}>
                      {item.LeaveRequestReason}
                    </Text>
                    <Text style={s.listItemSubtitle}>
                      {item.project?.ProjectName || 'Project'}
                    </Text>
                    <Text style={s.listItemDate}>
                      {new Date(item.LeaveRequestStart).toLocaleDateString(
                        'id-ID',
                      )}{' '}
                      -{' '}
                      {new Date(item.LeaveRequestEnd).toLocaleDateString(
                        'id-ID',
                      )}
                    </Text>
                  </View>
                  <View style={[s.statusBadge, statusConfig.style]}>
                    <Text style={statusConfig.textStyle}>
                      {statusConfig.text}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* Empty State */}
        {pendingAttendance.length === 0 &&
          pendingReimbursement.length === 0 &&
          pendingLeave.length === 0 && (
            <View style={s.emptyStateContainer}>
              <Icon
                name="check-circle-outline"
                size={64}
                color={theme.textMuted}
              />

              <Text style={s.emptyStateTitle}>All Clear!</Text>
              <Text style={s.emptyStateMessage}>
                You have no pending requests at the moment
              </Text>
            </View>
          )}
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
      shadowOffset: {width: 0, height: 2},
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
      width: 56,
      height: 56,
      borderRadius: 28,
      overflow: 'hidden',
      backgroundColor: 'rgba(255,255,255,0.2)',
    },
    avatarImage: {
      width: '100%',
      height: '100%',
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
      shadowOffset: {width: 0, height: 1},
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
      elevation: 1,
      shadowColor: '#000',
      shadowOffset: {width: 0, height: 1},
      shadowOpacity: 0.05,
      shadowRadius: 2,
    },
    listItemIconContainer: {
      width: 48,
      height: 48,
      borderRadius: 12,
      backgroundColor: theme.primaryBlue,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: SPACING.md,
    },
    listItemContent: {
      flex: 1,
      justifyContent: 'center',
    },
    listItemHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 4,
    },
    listItemDate: {
      fontSize: TYPOGRAPHY.fontSize.md,
      fontWeight: TYPOGRAPHY.fontWeight.semibold,
      color: theme.text,
      flex: 1,
    },
    listItemTime: {
      fontSize: TYPOGRAPHY.fontSize.sm,
      color: theme.primaryBlue,
    },
    listItemProject: {
      fontSize: TYPOGRAPHY.fontSize.sm,
      color: theme.textSecondary,
      marginTop: 4,
    },
    listItemActivity: {
      fontSize: TYPOGRAPHY.fontSize.sm,
      color: theme.text,
      marginTop: 4,
      fontStyle: 'italic',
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
