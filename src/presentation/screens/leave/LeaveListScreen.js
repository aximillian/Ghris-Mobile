import React, {useState, useCallback, useMemo} from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {diContainer} from '../../../di/container';
import {Logger} from '../../../infrastructure/logger/Logger';
import {useAppTheme} from '../../theme/useAppTheme';
import {SPACING} from '../../theme/spacing';
import {TYPOGRAPHY} from '../../theme/typography';
import {
  getStatusBadgeConfig,
  getStatusBadgeStyles,
} from '../../../shared/utils/StatusBadgeHelper';

const logger = Logger;

export const LeaveListScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => styles(theme), [theme]);
  const navigation = useNavigation();
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const getMyLeaveRequestsUseCase = useMemo(
    () => diContainer.resolve('GetMyLeaveRequestsUseCase'),
    [],
  );

  const loadLeaveRequests = async (page = 1, isRefresh = false) => {
    try {
      if (page === 1) {
        logger.info('LeaveListScreen: Loading leave requests (first page)');
      } else {
        logger.info('LeaveListScreen: Loading more leave requests', {page});
      }

      const result = await getMyLeaveRequestsUseCase.execute(page, 10);

      if (isRefresh || page === 1) {
        setLeaveRequests(result.data);
        setCurrentPage(1);
      } else {
        setLeaveRequests(prev => [...prev, ...result.data]);
      }

      // Check if there's more data
      setHasMore(result.data.length >= 10);

      logger.info('LeaveListScreen: Leave requests loaded', {
        page,
        count: result.data.length,
        hasMore: result.data.length >= 10,
      });
    } catch (error) {
      logger.error('LeaveListScreen: Error loading leave requests', error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
      setIsLoadingMore(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      setIsLoading(true);
      setCurrentPage(1);
      setHasMore(true);
      loadLeaveRequests(1, false);
    }, []),
  );

  const handleRefresh = () => {
    setIsRefreshing(true);
    setCurrentPage(1);
    setHasMore(true);
    loadLeaveRequests(1, true);
  };

  const handleLoadMore = () => {
    if (!isLoadingMore && hasMore && !isLoading) {
      setIsLoadingMore(true);
      const nextPage = currentPage + 1;
      setCurrentPage(nextPage);
      loadLeaveRequests(nextPage, false);
    }
  };

  const handleCreateNew = () => {
    navigation.navigate('NewLeaveRequest');
  };

  const formatDate = dateString => {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const renderLeaveItem = ({item}) => {
    const statusConfig = getStatusBadgeConfig(
      item.approvalStatus || '',
      s,
    );
    return (
      <TouchableOpacity
        style={s.leaveCard}
        onPress={() =>
          navigation.navigate('LeaveDetail', {leaveRequestId: item.id})
        }
        activeOpacity={0.7}>
        <View style={s.leaveHeader}>
          <Text style={s.leaveType}>
            {item.leaveTypeName || 'Leave Request'}
          </Text>
          <View style={[s.statusBadge, statusConfig.style]}>
            <Text style={statusConfig.textStyle}>{statusConfig.text}</Text>
          </View>
        </View>

        <View style={s.leaveContent}>
          <View style={s.dateRow}>
            <Icon name="calendar-range" size={16} color={theme.primaryBlue} />
            <Text style={s.dateText}>
              {formatDate(item.leaveRequestStart)} -{' '}
              {formatDate(item.leaveRequestEnd)}
            </Text>
          </View>

          <View style={s.reasonRow}>
            <Icon name="text" size={16} color={theme.textSecondary} />
            <Text style={s.reasonText} numberOfLines={2}>
              {item.leaveRequestReason}
            </Text>
          </View>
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

  const renderEmpty = () => {
    if (isLoading) return null;
    return (
      <View style={s.emptyContainer}>
        <Icon name="calendar-blank" size={64} color={theme.textMuted} />
        <Text style={s.emptyText}>No leave requests found</Text>
        <Text style={s.emptySubText}>
          Create your first leave request
        </Text>
      </View>
    );
  };

  if (isLoading) {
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
          <Text style={s.headerTitle}>Leave</Text>
          <View style={{width: 40}} />
        </View>

        <View style={s.centerContainer}>
          <ActivityIndicator size="large" color={theme.primaryBlue} />
          <Text style={s.loadingText}>
            Loading leave requests...
          </Text>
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
        <Text style={s.headerTitle}>Leave</Text>
        <View style={{width: 40}} />
      </View>

      <FlatList
        data={leaveRequests}
        renderItem={renderLeaveItem}
        keyExtractor={(item, index) => item.id || `leave-${index}`}
        contentContainerStyle={s.listContent}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            colors={[theme.primaryBlue]}
            tintColor={theme.primaryBlue}
          />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmpty}
      />

      <TouchableOpacity style={s.fab} onPress={handleCreateNew}>
        <Icon name="plus" size={24} color={theme.iconOnPrimary} />
      </TouchableOpacity>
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
      borderBottomColor: theme.lightGray,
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
    listContent: {
      padding: SPACING.md,
    },
    leaveCard: {
      backgroundColor: theme.white,
      borderRadius: 8,
      padding: SPACING.md,
      marginBottom: SPACING.md,
      elevation: 2,
      shadowColor: '#000',
      shadowOffset: {width: 0, height: 2},
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    leaveHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: SPACING.sm,
    },
    leaveType: {
      fontSize: TYPOGRAPHY.h3.fontSize,
      fontWeight: TYPOGRAPHY.h3.fontWeight,
      color: theme.text,
      flex: 1,
    },
    statusBadge: {
      paddingHorizontal: SPACING.sm,
      paddingVertical: 4,
      borderRadius: 12,
    },
    ...getStatusBadgeStyles(theme),
    statusText: {
      fontSize: 12,
      fontWeight: '600',
      color: theme.white,
    },
    leaveContent: {
      gap: SPACING.sm,
    },
    dateRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: SPACING.xs,
    },
    dateText: {
      fontSize: TYPOGRAPHY.body.fontSize,
      color: theme.text,
      fontWeight: '500',
    },
    reasonRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: SPACING.xs,
    },
    reasonText: {
      flex: 1,
      fontSize: TYPOGRAPHY.body.fontSize,
      color: theme.textSecondary,
      lineHeight: 20,
    },
    emptyContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: 100,
    },
    emptyText: {
      marginTop: SPACING.md,
      fontSize: TYPOGRAPHY.h3.fontSize,
      fontWeight: TYPOGRAPHY.h3.fontWeight,
      color: theme.textSecondary,
    },
    emptySubText: {
      marginTop: SPACING.xs,
      fontSize: TYPOGRAPHY.body.fontSize,
      color: theme.textMuted,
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
    fab: {
      position: 'absolute',
      right: SPACING.lg,
      bottom: SPACING.lg,
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: theme.primaryBlue,
      justifyContent: 'center',
      alignItems: 'center',
      elevation: 4,
      shadowColor: '#000',
      shadowOffset: {width: 0, height: 2},
      shadowOpacity: 0.25,
      shadowRadius: 4,
    },
  });

export default LeaveListScreen;
