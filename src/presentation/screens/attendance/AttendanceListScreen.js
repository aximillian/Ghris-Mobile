import React, {useState, useEffect, useMemo} from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
  RefreshControl,
} from 'react-native';
import ConfirmModal from '../../components/common/ConfirmModal';
import {useDialog} from '../../hooks/useDialog';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useNavigation, useFocusEffect} from '@react-navigation/native';
import {useAppTheme} from '../../theme/useAppTheme';
import {SPACING} from '../../theme/spacing';
import {TYPOGRAPHY} from '../../theme/typography';
import {diContainer} from '../../../di/container';
import {Logger} from '../../../infrastructure/logger/Logger';
import {
  getStatusBadgeConfig,
  getStatusBadgeStyles,
} from '../../../shared/utils/StatusBadgeHelper';

const AttendanceListScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => styles(theme), [theme]);
  const navigation = useNavigation();
  const {dialogProps, show} = useDialog();
  const [isLoading, setIsLoading] = useState(false);
  const [attendanceHistory, setAttendanceHistory] = useState([]);
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [refreshing, setRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [pageLimit, setPageLimit] = useState(10);

  const getMyAttendanceUseCase = useMemo(
    () => diContainer.get('GetMyAttendanceUseCase'),
    [],
  );

  const currentTime = new Date().toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  useEffect(() => {
    loadAttendanceData(1, false);
  }, []);

  // Reload data when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      setPage(1);
      setHasMore(true);
      loadAttendanceData(1, false);
    }, []),
  );

  const onRefresh = async () => {
    setRefreshing(true);
    setPage(1);
    setHasMore(true);
    await loadAttendanceData(1, true);
    setRefreshing(false);
  };

  const loadAttendanceData = async (pageNum = 1, isRefresh = false) => {
    try {
      if (pageNum === 1) {
        setIsLoading(true);
        Logger.info('📋 Loading attendance data (first page)...');
      } else {
        Logger.info('📋 Loading more attendance data...', {page: pageNum});
      }

      const result = await getMyAttendanceUseCase.execute(pageNum, 10);

      if (isRefresh || pageNum === 1) {
        setAttendanceHistory(result.data);
      } else {
        setAttendanceHistory(prev => [...prev, ...result.data]);
      }

      setTotalPages(result.totalPages);
      setHasMore(result.data.length >= 10);

      // Find today's attendance using local date (avoid timezone issues)
      const now = new Date();
      const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
        2,
        '0',
      )}-${String(now.getDate()).padStart(2, '0')}`;
      const todayItem = result.data.find(item => {
        const itemDate = new Date(item.attendanceDateTaskReceived);
        const itemDateStr = `${itemDate.getFullYear()}-${String(
          itemDate.getMonth() + 1,
        ).padStart(2, '0')}-${String(itemDate.getDate()).padStart(2, '0')}`;
        return itemDateStr === today;
      });
      if (pageNum === 1) {
        setTodayAttendance(todayItem || null);
      }

      Logger.info('✅ Attendance data loaded:', result.data.length, 'items');
    } catch (error) {
      Logger.error('❌ Failed to load attendance data:', error);
      show({type: 'info', variant: 'error', title: 'Failed to Load', message: error.message || 'Failed to load attendance data'});
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  };

  const handleLoadMore = () => {
    if (!isLoadingMore && hasMore && !isLoading) {
      setIsLoadingMore(true);
      const nextPage = page + 1;
      setPage(nextPage);
      loadAttendanceData(nextPage, false);
    }
  };

  const formatDate = dateString => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = timeString => {
    // timeString format: "HH:mm:ss"
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const renderAttendanceItem = ({item}) => {
    const statusConfig = getStatusBadgeConfig(item.approvalStatus || '', s);
    return (
      <TouchableOpacity
        style={s.historyItem}
        onPress={() =>
          navigation.navigate('AttendanceDetail', {attendanceId: item.id})
        }>
        <View style={s.iconContainer}>
          <Icon name="calendar" size={24} color={theme.iconOnPrimary} />
        </View>
        <View style={s.historyContent}>
          <View style={s.historyHeader}>
            <Text style={s.historyDate}>
              {formatDate(item.attendanceDateTaskReceived)}
            </Text>
            {item.approvalStatus && (
              <View style={[s.statusBadge, statusConfig.style]}>
                <Text style={statusConfig.textStyle}>{statusConfig.text}</Text>
              </View>
            )}
          </View>
          <Text style={s.historyTime}>
            {formatTime(item.attendanceStartTime)} -{' '}
            {item.attendanceEndTime ? formatTime(item.attendanceEndTime) : '-'}
          </Text>
          {item.projectName && (
            <Text style={s.historyProject} numberOfLines={1}>
              📁 {item.projectName}
            </Text>
          )}
          {item.attendanceActivity && (
            <Text style={s.historyActivity} numberOfLines={2}>
              {item.attendanceActivity}
            </Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const renderFooter = () => {
    if (!isLoadingMore) return null;
    return (
      <View style={s.footerLoader}>
        <ActivityIndicator size="small" color={theme.primaryBlue} />
        <Text style={s.footerText}>Loading more...</Text>
      </View>
    );
  };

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
        <Text style={s.headerTitle}>Attendance</Text>
        <View style={{width: 40}} />
      </View>

      <FlatList
        style={s.content}
        data={isLoading ? [] : attendanceHistory}
        renderItem={renderAttendanceItem}
        keyExtractor={(item, index) => item.id || `attendance-${index}`}
        contentContainerStyle={s.historyList}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[theme.primaryBlue]}
            tintColor={theme.primaryBlue}
          />
        }
        ListHeaderComponent={
          <>
            {/* Today's Attendance */}
            <View style={s.section}>
              <Text style={s.sectionTitle}>Today's Attendance</Text>

              {todayAttendance &&
              todayAttendance.approvalStatus?.toLowerCase() !== 'rejected' ? (
                <View style={s.todayCard}>
                  <View style={s.todayInfo}>
                    <View style={s.todayIconContainer}>
                      <Icon
                        name="check-circle"
                        size={32}
                        color={theme.success || '#10b981'}
                      />
                    </View>
                    <View>
                      <Text style={s.todayLabel}>Check In</Text>
                      <Text style={s.todayTime}>
                        {formatTime(todayAttendance.attendanceStartTime)}
                      </Text>
                      {todayAttendance.attendanceEndTime && (
                        <Text style={s.todayTimeSecondary}>
                          Check Out:{' '}
                          {formatTime(todayAttendance.attendanceEndTime)}
                        </Text>
                      )}
                    </View>
                  </View>
                  {(() => {
                    const statusConfig = getStatusBadgeConfig(
                      todayAttendance.approvalStatus || 'pending',
                      s,
                    );
                    return (
                      <View style={[s.statusBadge, statusConfig.style]}>
                        <Text style={statusConfig.textStyle}>
                          {statusConfig.text}
                        </Text>
                      </View>
                    );
                  })()}
                </View>
              ) : (
                <View style={s.todayCard}>
                  <View style={s.todayInfo}>
                    <View style={s.todayIconContainer}>
                      <Icon
                        name="clock-outline"
                        size={32}
                        color={theme.primaryBlue}
                      />
                    </View>
                    <View>
                      <Text style={s.todayLabel}>No Attendance</Text>
                      <Text style={s.todayTime}>{currentTime}</Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    style={s.checkOutButton}
                    onPress={() => navigation.navigate('NewAttendance')}>
                    <Text style={s.checkOutButtonText}>Submit</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            {/* Attendance History Title */}
            <View style={s.section}>
              <Text style={s.sectionTitle}>Attendance History</Text>
            </View>
          </>
        }
        ListEmptyComponent={
          isLoading ? (
            <ActivityIndicator size="large" color={theme.primaryBlue} />
          ) : (
            <View style={s.emptyContainer}>
              <Icon name="calendar-blank" size={64} color={theme.textMuted} />
              <Text style={s.emptyText}>No attendance history</Text>
              <Text style={s.emptySubText}>
                Your attendance records will appear here
              </Text>
            </View>
          )
        }
        ListFooterComponent={renderFooter}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
      />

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
      paddingHorizontal: SPACING.lg,
      paddingVertical: SPACING.md,
      backgroundColor: theme.white,
      borderBottomWidth: 1,
      borderBottomColor: theme.lightGray,
    },
    backButton: {
      padding: SPACING.sm,
    },
    headerTitle: {
      fontSize: TYPOGRAPHY.fontSize.xl,
      fontWeight: TYPOGRAPHY.fontWeight.bold,
      color: theme.textMain,
    },
    content: {
      flex: 1,
      paddingHorizontal: SPACING.lg,
    },
    section: {
      marginTop: SPACING.xl,
    },
    sectionTitle: {
      fontSize: TYPOGRAPHY.fontSize.lg,
      fontWeight: TYPOGRAPHY.fontWeight.bold,
      color: theme.textMain,
      marginBottom: SPACING.md,
    },
    todayCard: {
      backgroundColor: theme.white,
      borderRadius: 16,
      padding: SPACING.lg,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      elevation: 2,
      shadowColor: '#000',
      shadowOffset: {width: 0, height: 2},
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    todayInfo: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    todayIconContainer: {
      width: 56,
      height: 56,
      borderRadius: 12,
      backgroundColor: theme.primaryBlue + '20',
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: SPACING.md,
    },
    todayLabel: {
      fontSize: TYPOGRAPHY.fontSize.md,
      color: theme.textSecondary,
      marginBottom: 4,
    },
    todayTime: {
      fontSize: TYPOGRAPHY.fontSize.lg,
      fontWeight: TYPOGRAPHY.fontWeight.bold,
      color: theme.textMain,
    },
    todayTimeSecondary: {
      fontSize: TYPOGRAPHY.fontSize.sm,
      color: theme.textSecondary,
      marginTop: 4,
    },
    checkOutButton: {
      backgroundColor: theme.primaryBlue,
      paddingHorizontal: SPACING.xl,
      paddingVertical: SPACING.md,
      borderRadius: 12,
    },
    checkOutButtonText: {
      color: theme.white,
      fontSize: TYPOGRAPHY.fontSize.md,
      fontWeight: TYPOGRAPHY.fontWeight.semibold,
    },
    historyList: {
      gap: SPACING.md,
    },
    historyItem: {
      flexDirection: 'row',
      backgroundColor: theme.white,
      borderRadius: 12,
      padding: SPACING.md,
      elevation: 1,
      shadowColor: '#000',
      shadowOffset: {width: 0, height: 1},
      shadowOpacity: 0.05,
      shadowRadius: 2,
    },
    iconContainer: {
      width: 48,
      height: 48,
      borderRadius: 12,
      backgroundColor: theme.primaryBlue,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: SPACING.md,
    },
    historyContent: {
      flex: 1,
      justifyContent: 'center',
    },
    historyHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 4,
    },
    historyDate: {
      fontSize: TYPOGRAPHY.fontSize.md,
      fontWeight: TYPOGRAPHY.fontWeight.semibold,
      color: theme.textMain,
      flex: 1,
    },
    historyTime: {
      fontSize: TYPOGRAPHY.fontSize.sm,
      color: theme.primaryBlue,
    },
    historyProject: {
      fontSize: TYPOGRAPHY.fontSize.sm,
      color: theme.textSecondary,
      marginTop: 4,
    },
    historyActivity: {
      fontSize: TYPOGRAPHY.fontSize.sm,
      color: theme.textMain,
      marginTop: 4,
      fontStyle: 'italic',
    },
    statusBadge: {
      paddingHorizontal: SPACING.sm,
      paddingVertical: 4,
      borderRadius: 8,
      alignSelf: 'flex-start',
    },
    ...getStatusBadgeStyles(theme),
    statusText: {
      fontSize: TYPOGRAPHY.fontSize.xs || 10,
      fontWeight: TYPOGRAPHY.fontWeight.semibold,
      color: theme.white,
    },
    emptyContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: SPACING.xl * 2,
    },
    emptyText: {
      fontSize: TYPOGRAPHY.fontSize.lg,
      fontWeight: TYPOGRAPHY.fontWeight.semibold,
      color: theme.textMuted,
      marginTop: SPACING.md,
    },
    emptySubText: {
      fontSize: TYPOGRAPHY.fontSize.sm,
      color: theme.textSecondary,
      marginTop: SPACING.xs,
    },
    footerLoader: {
      paddingVertical: SPACING.md,
      alignItems: 'center',
    },
    footerText: {
      marginTop: SPACING.xs,
      fontSize: TYPOGRAPHY.fontSize.sm,
      color: theme.textSecondary,
    },
  });

export default AttendanceListScreen;
