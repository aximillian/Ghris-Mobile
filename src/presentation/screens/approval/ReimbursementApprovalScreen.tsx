import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { diContainer } from '../../../di/container';
import { GetPendingReimbursementApprovalsUseCase } from '../../../core/usecases/reimbursement/GetPendingReimbursementApprovalsUseCase';
import { ApproveReimbursementUseCase } from '../../../core/usecases/reimbursement/ApproveReimbursementUseCase';
import { Reimbursement } from '../../../core/entities/Reimbursement';
import { Logger } from '../../../infrastructure/logger/Logger';
import { useAppTheme } from '../../theme/useAppTheme';
import { SPACING } from '../../theme/spacing';
import { TYPOGRAPHY } from '../../theme/typography';

const logger = Logger;

const ReimbursementApprovalScreen: React.FC = () => {
  const theme = useAppTheme();
  const [reimbursements, setReimbursements] = useState<Reimbursement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const getPendingApprovalsUseCase = diContainer.resolve<GetPendingReimbursementApprovalsUseCase>(
    'GetPendingReimbursementApprovalsUseCase'
  );
  const approveReimbursementUseCase = diContainer.resolve<ApproveReimbursementUseCase>(
    'ApproveReimbursementUseCase'
  );

  const loadPendingApprovals = async (page: number = 1, isRefresh: boolean = false) => {
    try {
      if (page === 1) {
        logger.info('ReimbursementApprovalScreen: Loading pending reimbursements (first page)');
      } else {
        logger.info('ReimbursementApprovalScreen: Loading more reimbursements', { page });
      }
      
      const data = await getPendingApprovalsUseCase.execute(page, 10);
      
      if (isRefresh || page === 1) {
        setReimbursements(data);
      } else {
        setReimbursements(prev => [...prev, ...data]);
      }
      
      setHasMore(data.length >= 10);
      
      logger.info('ReimbursementApprovalScreen: Loaded reimbursements', { count: data.length });
    } catch (error) {
      logger.error('ReimbursementApprovalScreen: Error loading reimbursements', error);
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
      loadPendingApprovals(1, false);
    }, [])
  );

  const handleRefresh = () => {
    setIsRefreshing(true);
    setCurrentPage(1);
    setHasMore(true);
    loadPendingApprovals(1, true);
  };

  const handleLoadMore = () => {
    if (!isLoadingMore && hasMore && !isLoading) {
      setIsLoadingMore(true);
      const nextPage = currentPage + 1;
      setCurrentPage(nextPage);
      loadPendingApprovals(nextPage, false);
    }
  };

  const handleApprove = (reimbursement: Reimbursement, action: 'approve' | 'reject') => {
    if (processingId) return; // Prevent multiple simultaneous approvals
    
    const actionText = action === 'approve' ? 'Approve' : 'Reject';
    
    Alert.alert(
      `${actionText} Reimbursement`,
      `Are you sure you want to ${action} this reimbursement from ${reimbursement.userName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: actionText,
          style: action === 'approve' ? 'default' : 'destructive',
          onPress: async () => {
            try {
              setProcessingId(reimbursement.id || '');
              logger.info('ReimbursementApprovalScreen: Approving reimbursement', {
                reimbursementId: reimbursement.id,
                action,
              });

              await approveReimbursementUseCase.execute({
                reimbursementId: reimbursement.id || '',
                action,
              });

              Alert.alert('Success', `Reimbursement ${action}d successfully`);
              await loadPendingApprovals(1, true);
            } catch (error) {
              logger.error('ReimbursementApprovalScreen: Error approving reimbursement', error);
              Alert.alert('Error', `Failed to ${action} reimbursement`);
            } finally {
              setProcessingId(null);
            }
          },
        },
      ]
    );
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const renderReimbursementItem = ({ item }: { item: Reimbursement }) => (
    <View style={styles(theme).card}>
      <View style={styles(theme).cardHeader}>
        <View style={styles(theme).userInfo}>
          <Icon name="account-circle" size={40} color={theme.primaryBlue} />
          <View style={styles(theme).userDetails}>
            <Text style={styles(theme).userName}>{item.userName}</Text>
            <Text style={styles(theme).userEmail}>{item.userEmail}</Text>
          </View>
        </View>
        <View style={styles(theme).amountBadge}>
          <Text style={styles(theme).amountText}>{formatCurrency(item.totalAmount || 0)}</Text>
        </View>
      </View>

      <View style={styles(theme).infoSection}>
        {item.projectName && (
          <View style={styles(theme).infoRow}>
            <Icon name="briefcase" size={16} color={theme.textSecondary} />
            <Text style={styles(theme).infoText}>{item.projectName}</Text>
          </View>
        )}
        
        <View style={styles(theme).infoRow}>
          <Icon name="calendar" size={16} color={theme.textSecondary} />
          <Text style={styles(theme).infoText}>{formatDate(item.createdAt || '')}</Text>
        </View>

        <View style={styles(theme).infoRow}>
          <Icon name="receipt" size={16} color={theme.textSecondary} />
          <Text style={styles(theme).infoText}>
            {item.details.length} item{item.details.length > 1 ? 's' : ''}
          </Text>
        </View>
      </View>

      <View style={styles(theme).detailsSection}>
        <Text style={styles(theme).detailsTitle}>Details:</Text>
        {item.details.map((detail, index) => (
          <View key={index} style={styles(theme).detailRow}>
            <Text style={styles(theme).detailType}>• {detail.reimbursesTypeName}</Text>
            <Text style={styles(theme).detailAmount}>{formatCurrency(detail.reimbursesAmount)}</Text>
          </View>
        ))}
      </View>

      <View style={styles(theme).buttonRow}>
        <TouchableOpacity
          style={[styles(theme).button, styles(theme).rejectButton, (processingId === item.id) && styles(theme).buttonDisabled]}
          onPress={() => handleApprove(item, 'reject')}
          disabled={processingId !== null}
        >
          {processingId === item.id ? (
            <ActivityIndicator size="small" color={theme.white} />
          ) : (
            <>
              <Icon name="close-circle" size={20} color={theme.white} />
              <Text style={styles(theme).buttonText}>Reject</Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles(theme).button, styles(theme).approveButton, (processingId === item.id) && styles(theme).buttonDisabled]}
          onPress={() => handleApprove(item, 'approve')}
          disabled={processingId !== null}
        >
          {processingId === item.id ? (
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

  if (isLoading) {
    return (
      <View style={styles(theme).centerContainer}>
        <ActivityIndicator size="large" color={theme.primaryBlue} />
        <Text style={styles(theme).loadingText}>Loading reimbursements...</Text>
      </View>
    );
  }

  if (reimbursements.length === 0) {
    return (
      <View style={styles(theme).emptyContainer}>
        <Icon name="clipboard-check-outline" size={80} color={theme.textMuted} />
        <Text style={styles(theme).emptyText}>No pending reimbursements</Text>
        <Text style={styles(theme).emptySubtext}>All reimbursements have been processed</Text>
      </View>
    );
  }

  const renderFooter = () => {
    if (!isLoadingMore) return null;
    return (
      <View style={styles(theme).footerLoader}>
        <ActivityIndicator size="small" color={theme.primaryBlue} />
        <Text style={styles(theme).footerText}>Loading more...</Text>
      </View>
    );
  };

  return (
    <View style={styles(theme).container}>
      <FlatList
        data={reimbursements}
        renderItem={renderReimbursementItem}
        keyExtractor={(item, index) => item.id || `reimb-approval-${index}`}
        contentContainerStyle={styles(theme).listContent}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            colors={[theme.primaryBlue]}
          />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderFooter}
      />
    </View>
  );
};

const styles = (theme: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.background,
  },
  loadingText: {
    ...TYPOGRAPHY.body,
    marginTop: SPACING.md,
    color: theme.textSecondary,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.background,
    padding: SPACING.xl,
  },
  emptyText: {
    ...TYPOGRAPHY.h3,
    color: theme.textMain,
    marginTop: SPACING.lg,
    textAlign: 'center',
  },
  emptySubtext: {
    ...TYPOGRAPHY.body,
    color: theme.textSecondary,
    marginTop: SPACING.sm,
    textAlign: 'center',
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
  listContent: {
    padding: SPACING.md,
  },
  card: {
    backgroundColor: theme.white,
    borderRadius: 12,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
  },
  userInfo: {
    flexDirection: 'row',
    flex: 1,
  },
  userDetails: {
    marginLeft: SPACING.sm,
    flex: 1,
  },
  userName: {
    ...TYPOGRAPHY.h3,
    fontSize: 16,
    color: theme.textMain,
  },
  userEmail: {
    ...TYPOGRAPHY.caption,
    color: theme.textSecondary,
    marginTop: 2,
  },
  amountBadge: {
    backgroundColor: theme.primaryBlue,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: 8,
  },
  amountText: {
    ...TYPOGRAPHY.caption,
    fontWeight: 'bold',
    color: theme.white,
  },
  infoSection: {
    borderTopWidth: 1,
    borderTopColor: theme.border,
    paddingTop: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  infoText: {
    ...TYPOGRAPHY.caption,
    color: theme.textSecondary,
    marginLeft: SPACING.xs,
  },
  detailsSection: {
    backgroundColor: theme.backgroundCard,
    borderRadius: 8,
    padding: SPACING.sm,
    marginBottom: SPACING.md,
  },
  detailsTitle: {
    ...TYPOGRAPHY.caption,
    fontWeight: 'bold',
    color: theme.textMain,
    marginBottom: SPACING.xs,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.xs,
  },
  detailType: {
    ...TYPOGRAPHY.caption,
    color: theme.textSecondary,
    flex: 1,
  },
  detailAmount: {
    ...TYPOGRAPHY.caption,
    fontWeight: '600',
    color: theme.textMain,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm,
    borderRadius: 8,
    gap: SPACING.xs,
  },
  approveButton: {
    backgroundColor: theme.success,
  },
  rejectButton: {
    backgroundColor: theme.error,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.white,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});

export default ReimbursementApprovalScreen;

