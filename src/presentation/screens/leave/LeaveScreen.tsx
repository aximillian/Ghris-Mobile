import React, { useState, useCallback } from 'react';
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
  ScrollView,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { diContainer } from '../../../di/container';
import { GetMyLeaveRequestsUseCase } from '../../../core/usecases/leave/GetMyLeaveRequestsUseCase';
import { LeaveRequest } from '../../../core/entities/Leave';
import { Logger } from '../../../infrastructure/logger/Logger';
import { useAppTheme } from '../../theme/useAppTheme';
import { SPACING } from '../../theme/spacing';
import { TYPOGRAPHY } from '../../theme/typography';
import { RootStackParamList } from '../../navigation/types';
import { getStatusBadgeConfig, getStatusBadgeStyles } from '../../../shared/utils/StatusBadgeHelper';

const logger = Logger;

type LeaveScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Leave'>;

export const LeaveScreen: React.FC = () => {
  const theme = useAppTheme();
  const navigation = useNavigation<LeaveScreenNavigationProp>();
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const getMyLeaveRequestsUseCase = diContainer.resolve<GetMyLeaveRequestsUseCase>(
    'GetMyLeaveRequestsUseCase'
  );

  const loadLeaveRequests = async (page: number = 1, isRefresh: boolean = false) => {
    try {
      if (page === 1) {
        logger.info('LeaveScreen: Loading leave requests (first page)');
      } else {
        logger.info('LeaveScreen: Loading more leave requests', { page });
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
      
      logger.info('LeaveScreen: Leave requests loaded', { 
        page, 
        count: result.data.length,
        hasMore: result.data.length >= 10
      });
    } catch (error) {
      logger.error('LeaveScreen: Error loading leave requests', error);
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
    }, [])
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

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const renderLeaveItem = ({ item }: { item: LeaveRequest }) => {
    const statusConfig = getStatusBadgeConfig(item.approvalStatus || '', styles(theme));
    return (
      <View style={styles(theme).leaveCard}>
        <View style={styles(theme).leaveHeader}>
          <Text style={styles(theme).leaveType}>{item.leaveTypeName || 'Leave Request'}</Text>
          <View style={[styles(theme).statusBadge, statusConfig.style]}>
            <Text style={statusConfig.textStyle}>{statusConfig.text}</Text>
          </View>
        </View>
        
        <View style={styles(theme).leaveContent}>
          <View style={styles(theme).dateRow}>
            <Icon name="calendar-range" size={16} color={theme.primaryBlue} />
            <Text style={styles(theme).dateText}>
              {formatDate(item.leaveRequestStart)} - {formatDate(item.leaveRequestEnd)}
            </Text>
          </View>
          
          <View style={styles(theme).reasonRow}>
            <Icon name="text" size={16} color={theme.textSecondary} />
            <Text style={styles(theme).reasonText} numberOfLines={2}>
              {item.leaveRequestReason}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  const renderFooter = () => {
    if (!isLoadingMore) return null;
    return (
      <View style={styles(theme).footerLoader}>
        <ActivityIndicator size="small" color={theme.primaryBlue} />
        <Text style={styles(theme).footerText}>Loading more...</Text>
      </View>
    );
  };

  const renderEmpty = () => {
    if (isLoading) return null;
    return (
      <View style={styles(theme).emptyContainer}>
        <Icon name="calendar-blank" size={64} color={theme.textMuted} />
        <Text style={styles(theme).emptyText}>No leave requests found</Text>
        <Text style={styles(theme).emptySubText}>Create your first leave request</Text>
      </View>
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles(theme).container}>
        <StatusBar barStyle="dark-content" backgroundColor={theme.white} />
        
        {/* Header */}
        <View style={styles(theme).header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles(theme).backButton}>
            <Icon name="arrow-left" size={24} color={theme.textMain} />
          </TouchableOpacity>
          <Text style={styles(theme).headerTitle}>Leave</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles(theme).centerContainer}>
          <ActivityIndicator size="large" color={theme.primaryBlue} />
          <Text style={styles(theme).loadingText}>Loading leave requests...</Text>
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
        <Text style={styles(theme).headerTitle}>Leave</Text>
        <View style={{ width: 40 }} />
      </View>

      <FlatList
        data={leaveRequests}
        renderItem={renderLeaveItem}
        keyExtractor={(item, index) => item.id || `leave-${index}`}
        contentContainerStyle={styles(theme).listContent}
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

      <TouchableOpacity style={styles(theme).fab} onPress={handleCreateNew}>
        <Icon name="plus" size={24} color={theme.white} />
      </TouchableOpacity>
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
    borderBottomColor: theme.lightGray,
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
    shadowOffset: { width: 0, height: 2 },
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
    fontWeight: TYPOGRAPHY.h3.fontWeight as any,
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
    fontWeight: TYPOGRAPHY.h3.fontWeight as any,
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
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
});

export default LeaveScreen;

