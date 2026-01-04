import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useFocusEffect } from '@react-navigation/native';
import { useAppTheme } from '../../theme/useAppTheme';
import { SPACING } from '../../theme/spacing';
import { TYPOGRAPHY } from '../../theme/typography';
import { diContainer } from '../../../di/container';
import { GetPendingLeaveApprovalsUseCase } from '../../../core/usecases/leave/GetPendingLeaveApprovalsUseCase';
import { ApproveLeaveRequestUseCase } from '../../../core/usecases/leave/ApproveLeaveRequestUseCase';
import { LeaveRequest } from '../../../core/entities/Leave';
import { Logger } from '../../../infrastructure/logger/Logger';
import { getStatusBadgeConfig, getStatusBadgeStyles } from '../../../shared/utils/StatusBadgeHelper';

const LeaveApprovalScreen: React.FC = () => {
  const theme = useAppTheme();

  const [approvals, setApprovals] = useState<LeaveRequest[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  let getPendingApprovalsUseCase: GetPendingLeaveApprovalsUseCase | null = null;
  let approveLeaveUseCase: ApproveLeaveRequestUseCase | null = null;

  try {
    getPendingApprovalsUseCase = diContainer.get<GetPendingLeaveApprovalsUseCase>('GetPendingLeaveApprovalsUseCase');
    approveLeaveUseCase = diContainer.get<ApproveLeaveRequestUseCase>('ApproveLeaveRequestUseCase');
  } catch (error) {
    Logger.error('❌ Failed to resolve use cases:', error);
  }

  useEffect(() => {
    if (getPendingApprovalsUseCase) {
      loadPendingApprovals(1, false);
    }
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      if (getPendingApprovalsUseCase) {
        setCurrentPage(1);
        setHasMore(true);
        loadPendingApprovals(1, false);
      }
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    setCurrentPage(1);
    setHasMore(true);
    await loadPendingApprovals(1, true);
    setRefreshing(false);
  };

  const loadPendingApprovals = async (page: number = 1, isRefresh: boolean = false) => {
    if (!getPendingApprovalsUseCase) {
      Logger.error('❌ GetPendingLeaveApprovalsUseCase not available');
      setApprovals([]);
      return;
    }
    
    try {
      if (page === 1) {
        setIsLoading(true);
        Logger.info('📋 Loading pending leave approvals (first page)...');
      } else {
        Logger.info('📋 Loading more leave approvals...', { page });
      }
      
      const result = await getPendingApprovalsUseCase.execute(page, 10);
      
      if (isRefresh || page === 1) {
        setApprovals(result);
      } else {
        setApprovals(prev => [...prev, ...result]);
      }
      
      setHasMore(result.length >= 10);
      
      Logger.info('✅ Loaded', result.length, 'pending leave approvals');
    } catch (error: any) {
      Logger.error('❌ Failed to load pending leave approvals:', error);
      Alert.alert('Error', error.message || 'Failed to load pending approvals');
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  };

  const handleLoadMore = () => {
    if (!isLoadingMore && hasMore && !isLoading) {
      setIsLoadingMore(true);
      const nextPage = currentPage + 1;
      setCurrentPage(nextPage);
      loadPendingApprovals(nextPage, false);
    }
  };

  const handleApproval = async (id: string, action: 'approve' | 'reject') => {
    if (!approveLeaveUseCase) {
      Alert.alert('Error', 'Approval service not available');
      return;
    }
    
    try {
      setProcessingId(id);
      Logger.info(`🔄 Processing ${action} for leave request:`, id);

      await approveLeaveUseCase.execute({ leaveRequestId: id, action });

      Logger.info(`✅ ${action} successful`);
      Alert.alert(
        'Success',
        `Leave request ${action === 'approve' ? 'approved' : 'rejected'} successfully`,
        [{ text: 'OK', onPress: () => loadPendingApprovals() }]
      );
    } catch (error: any) {
      Logger.error(`❌ Failed to ${action}:`, error);
      Alert.alert('Error', error.message || `Failed to ${action} leave request`);
    } finally {
      setProcessingId(null);
    }
  };

  const showApprovalDialog = (item: LeaveRequest, action: 'approve' | 'reject') => {
    if (!item.id) {
      Alert.alert('Error', 'Invalid leave request ID');
      return;
    }
    
    Alert.alert(
      `${action === 'approve' ? 'Approve' : 'Reject'} Leave Request`,
      `Are you sure you want to ${action} leave request from ${item.userName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: action === 'approve' ? 'Approve' : 'Reject',
          style: action === 'approve' ? 'default' : 'destructive',
          onPress: () => handleApproval(item.id!, action),
        },
      ]
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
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

  const calculateDays = (startDate: string, endDate: string) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays + 1;
  };

  const renderItem = ({ item }: { item: LeaveRequest }) => {
    const isProcessing = processingId === item.id;
    const days = calculateDays(item.leaveRequestStart, item.leaveRequestEnd);
    const statusConfig = getStatusBadgeConfig(item.approvalStatus || '', styles(theme));

    return (
      <View style={styles(theme).card}>
        <View style={styles(theme).cardHeader}>
          <View style={styles(theme).employeeInfo}>
            <Icon name="account-circle" size={40} color={theme.primaryBlue} />
            <View style={styles(theme).nameContainer}>
              <Text style={styles(theme).employeeName}>{item.userName}</Text>
              <Text style={styles(theme).leaveType}>{item.leaveTypeName}</Text>
              <Text style={styles(theme).emailText}>{item.userEmail}</Text>
            </View>
          </View>
          <View style={[styles(theme).statusBadge, statusConfig.style]}>
            <Text style={statusConfig.textStyle}>{statusConfig.text}</Text>
          </View>
        </View>

        <View style={styles(theme).cardContent}>
          <View style={styles(theme).durationContainer}>
            <View style={styles(theme).dateBox}>
              <Icon name="calendar-start" size={20} color={theme.primaryBlue} />
              <View>
                <Text style={styles(theme).dateLabel}>Start Date</Text>
                <Text style={styles(theme).dateValue}>{formatDate(item.leaveRequestStart)}</Text>
              </View>
            </View>
            
            <Icon name="arrow-right" size={24} color={theme.textSecondary} />
            
            <View style={styles(theme).dateBox}>
              <Icon name="calendar-end" size={20} color={theme.primaryBlue} />
              <View>
                <Text style={styles(theme).dateLabel}>End Date</Text>
                <Text style={styles(theme).dateValue}>{formatDate(item.leaveRequestEnd)}</Text>
              </View>
            </View>
          </View>

          <View style={styles(theme).daysContainer}>
            <Icon name="calendar-clock" size={20} color={theme.success} />
            <Text style={styles(theme).daysText}>{days} day(s)</Text>
          </View>

          {item.projectName && (
            <View style={styles(theme).infoRow}>
              <Icon name="folder" size={20} color={theme.primaryBlue} />
              <Text style={styles(theme).infoLabel}>Project:</Text>
              <Text style={styles(theme).infoValue} numberOfLines={1}>{item.projectName}</Text>
            </View>
          )}

          {item.leaveRequestReason && (
            <View style={styles(theme).reasonContainer}>
              <Icon name="comment-text" size={20} color={theme.primaryBlue} />
              <Text style={styles(theme).reasonLabel}>Reason:</Text>
              <Text style={styles(theme).reasonText} numberOfLines={2}>{item.leaveRequestReason}</Text>
            </View>
          )}
        </View>

        <View style={styles(theme).cardActions}>
          <TouchableOpacity 
            style={[
              styles(theme).actionButton, 
              styles(theme).rejectButton,
              isProcessing && styles(theme).buttonDisabled
            ]}
            onPress={() => item.id && showApprovalDialog(item, 'reject')}
            disabled={isProcessing || !item.id}
          >
            {isProcessing ? (
              <ActivityIndicator size="small" color={theme.white} />
            ) : (
              <>
                <Icon name="close-circle" size={20} color={theme.white} />
                <Text style={styles(theme).buttonText}>Reject</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity 
            style={[
              styles(theme).actionButton, 
              styles(theme).approveButton,
              isProcessing && styles(theme).buttonDisabled
            ]}
            onPress={() => item.id && showApprovalDialog(item, 'approve')}
            disabled={isProcessing || !item.id}
          >
            {isProcessing ? (
              <ActivityIndicator size="small" color={theme.white} />
            ) : (
              <>
                <Icon name="check-circle" size={20} color={theme.white} />
                <Text style={styles(theme).buttonText}>Approve</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles(theme).container}>
      {!getPendingApprovalsUseCase || !approveLeaveUseCase ? (
        <View style={styles(theme).emptyContainer}>
          <Icon name="alert-circle" size={80} color={theme.error} />
          <Text style={styles(theme).emptyText}>Service not available</Text>
          <Text style={styles(theme).loadingText}>Please restart the app</Text>
        </View>
      ) : isLoading && !refreshing ? (
        <View style={styles(theme).loadingContainer}>
          <ActivityIndicator size="large" color={theme.primaryBlue} />
          <Text style={styles(theme).loadingText}>Loading approvals...</Text>
        </View>
      ) : approvals.length > 0 ? (
        <FlatList
          data={approvals}
          renderItem={renderItem}
          keyExtractor={(item, index) => item.id || `leave-approval-${index}`}
          contentContainerStyle={styles(theme).listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[theme.primaryBlue]}
              tintColor={theme.primaryBlue}
            />
          }
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={renderFooter}
        />
      ) : (
        <View style={styles(theme).emptyContainer}>
          <Icon name="calendar-blank" size={80} color={theme.textSecondary} />
          <Text style={styles(theme).emptyText}>No leave approvals pending</Text>
        </View>
      )}
    </View>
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
    gap: SPACING.md,
  },
  loadingText: {
    ...TYPOGRAPHY.body,
    color: theme.textSecondary,
  },
  listContent: {
    padding: SPACING.md,
  },
  card: {
    backgroundColor: theme.white,
    borderRadius: 12,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
  },
  employeeInfo: {
    flexDirection: 'row',
    flex: 1,
    gap: SPACING.sm,
  },
  nameContainer: {
    flex: 1,
  },
  employeeName: {
    ...TYPOGRAPHY.body,
    fontWeight: '600',
    color: theme.text,
  },
  leaveType: {
    ...TYPOGRAPHY.caption,
    color: theme.textSecondary,
    marginTop: SPACING.xs,
  },
  emailText: {
    ...TYPOGRAPHY.caption,
    color: theme.textSecondary,
    fontSize: 11,
  },
  statusBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 8,
  },
  ...getStatusBadgeStyles(theme),
  statusText: {
    ...TYPOGRAPHY.caption,
    color: theme.white,
    fontWeight: '600',
  },
  cardContent: {
    borderTopWidth: 1,
    borderTopColor: theme.border,
    paddingTop: SPACING.md,
    gap: SPACING.md,
  },
  durationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.lightBlue,
    padding: SPACING.md,
    borderRadius: 8,
  },
  dateBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    flex: 1,
  },
  dateLabel: {
    ...TYPOGRAPHY.caption,
    color: theme.textSecondary,
  },
  dateValue: {
    ...TYPOGRAPHY.caption,
    color: theme.text,
    fontWeight: '600',
    marginTop: SPACING.xs,
  },
  daysContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  daysText: {
    ...TYPOGRAPHY.body,
    color: theme.success,
    fontWeight: '600',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  infoLabel: {
    ...TYPOGRAPHY.caption,
    color: theme.textSecondary,
    width: 60,
  },
  infoValue: {
    ...TYPOGRAPHY.caption,
    color: theme.text,
    fontWeight: '600',
    flex: 1,
  },
  reasonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  reasonLabel: {
    ...TYPOGRAPHY.caption,
    color: theme.textSecondary,
    width: 60,
  },
  reasonText: {
    ...TYPOGRAPHY.caption,
    color: theme.text,
    flex: 1,
  },
  cardActions: {
    flexDirection: 'row',
    marginTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: theme.border,
    paddingTop: SPACING.md,
    gap: SPACING.sm,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
    paddingVertical: SPACING.sm,
    borderRadius: 8,
  },
  approveButton: {
    backgroundColor: theme.success,
  },
  rejectButton: {
    backgroundColor: theme.error,
  },
  buttonText: {
    ...TYPOGRAPHY.caption,
    color: theme.white,
    fontWeight: '600',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  actionText: {
    ...TYPOGRAPHY.caption,
    color: theme.primaryBlue,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  emptyText: {
    ...TYPOGRAPHY.body,
    color: theme.textSecondary,
    marginTop: SPACING.md,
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

export default LeaveApprovalScreen;

