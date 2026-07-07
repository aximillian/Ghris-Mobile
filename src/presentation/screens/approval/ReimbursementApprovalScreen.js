import React, {useState, useCallback, useMemo} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import ConfirmModal from '../../components/common/ConfirmModal';
import {useDialog} from '../../hooks/useDialog';
import {useFocusEffect} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {diContainer} from '../../../di/container';
import {Logger} from '../../../infrastructure/logger/Logger';
import {useAppTheme} from '../../theme/useAppTheme';
import {SPACING} from '../../theme/spacing';
import {TYPOGRAPHY} from '../../theme/typography';

const logger = Logger;

const ReimbursementApprovalScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => styles(theme), [theme]);
  const {dialogProps, show} = useDialog();
  const [reimbursements, setReimbursements] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  const getPendingApprovalsUseCase = useMemo(
    () => diContainer.resolve('GetPendingReimbursementApprovalsUseCase'),
    [],
  );
  const approveReimbursementUseCase = useMemo(
    () => diContainer.resolve('ApproveReimbursementUseCase'),
    [],
  );

  const loadPendingApprovals = async (page = 1, isRefresh = false) => {
    try {
      if (page === 1) {
        logger.info(
          'ReimbursementApprovalScreen: Loading pending reimbursements (first page)',
        );
      } else {
        logger.info(
          'ReimbursementApprovalScreen: Loading more reimbursements',
          {page},
        );
      }

      const data = await getPendingApprovalsUseCase.execute(page, 10);

      if (isRefresh || page === 1) {
        setReimbursements(data);
      } else {
        setReimbursements(prev => [...prev, ...data]);
      }

      setHasMore(data.length >= 10);

      logger.info('ReimbursementApprovalScreen: Loaded reimbursements', {
        count: data.length,
      });
    } catch (error) {
      logger.error(
        'ReimbursementApprovalScreen: Error loading reimbursements',
        error,
      );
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
    }, []),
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

  const handleApprove = (reimbursement, action) => {
    if (processingId) return;

    show({
      type: 'confirm',
      variant: action === 'approve' ? 'confirm' : 'warning',
      title: `${action === 'approve' ? 'Approve' : 'Reject'} Reimbursement`,
      message: `Are you sure you want to ${action === 'approve' ? 'approve' : 'reject'} the reimbursement from ${reimbursement.userName}?`,
      confirmText: action === 'approve' ? 'Approve' : 'Reject',
      confirmVariant: action === 'approve' ? 'success' : 'destructive',
      onConfirm: async () => {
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

          show({
            type: 'info',
            variant: 'success',
            title: 'Success',
            message: `Reimbursement ${action === 'approve' ? 'approved' : 'rejected'} successfully`,
            onConfirm: () => loadPendingApprovals(1, true),
          });
        } catch (error) {
          logger.error('ReimbursementApprovalScreen: Error approving reimbursement', error);
          show({type: 'info', variant: 'error', title: 'Failed', message: `Failed to ${action === 'approve' ? 'approve' : 'reject'} reimbursement`});
        } finally {
          setProcessingId(null);
        }
      },
    });
  };

  const formatCurrency = amount => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = dateString => {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const renderReimbursementItem = ({item}) => (
    <View style={s.card}>
      <View style={s.cardHeader}>
        <View style={s.userInfo}>
          <Icon name="account-circle" size={40} color={theme.primaryBlue} />
          <View style={s.userDetails}>
            <Text style={s.userName}>{item.userName}</Text>
            <Text style={s.userEmail}>{item.userEmail}</Text>
          </View>
        </View>
        <View style={s.amountBadge}>
          <Text style={s.amountText}>
            {formatCurrency(item.totalAmount || 0)}
          </Text>
        </View>
      </View>

      <View style={s.infoSection}>
        {item.projectName && (
          <View style={s.infoRow}>
            <Icon name="briefcase" size={16} color={theme.textSecondary} />
            <Text style={s.infoText}>{item.projectName}</Text>
          </View>
        )}

        <View style={s.infoRow}>
          <Icon name="calendar" size={16} color={theme.textSecondary} />
          <Text style={s.infoText}>
            {formatDate(item.createdAt || '')}
          </Text>
        </View>

        <View style={s.infoRow}>
          <Icon name="receipt" size={16} color={theme.textSecondary} />
          <Text style={s.infoText}>
            {item.details.length} item{item.details.length > 1 ? 's' : ''}
          </Text>
        </View>
      </View>

      <View style={s.detailsSection}>
        <Text style={s.detailsTitle}>Details:</Text>
        {item.details.map((detail, index) => (
          <View key={index} style={s.detailRow}>
            <Text style={s.detailType}>
              • {detail.reimbursesTypeName}
            </Text>
            <Text style={s.detailAmount}>
              {formatCurrency(detail.reimbursesAmount)}
            </Text>
          </View>
        ))}
      </View>

      <View style={s.buttonRow}>
        <TouchableOpacity
          style={[
            s.button,
            s.rejectButton,
            processingId === item.id && s.buttonDisabled,
          ]}
          onPress={() => handleApprove(item, 'reject')}
          disabled={processingId !== null}>
          {processingId === item.id ? (
            <ActivityIndicator size="small" color={theme.white} />
          ) : (
            <>
              <Icon name="close-circle" size={20} color={theme.white} />
              <Text style={s.buttonText}>Reject</Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            s.button,
            s.approveButton,
            processingId === item.id && s.buttonDisabled,
          ]}
          onPress={() => handleApprove(item, 'approve')}
          disabled={processingId !== null}>
          {processingId === item.id ? (
            <ActivityIndicator size="small" color={theme.white} />
          ) : (
            <>
              <Icon name="check-circle" size={20} color={theme.white} />
              <Text style={s.buttonText}>Approve</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );

  if (isLoading) {
    return (
      <View style={s.centerContainer}>
        <ActivityIndicator size="large" color={theme.primaryBlue} />
        <Text style={s.loadingText}>Loading reimbursements...</Text>
      </View>
    );
  }

  if (reimbursements.length === 0) {
    return (
      <View style={s.emptyContainer}>
        <Icon
          name="clipboard-check-outline"
          size={80}
          color={theme.textMuted}
        />

        <Text style={s.emptyText}>No pending reimbursements</Text>
        <Text style={s.emptySubtext}>
          All reimbursements have been processed
        </Text>
      </View>
    );
  }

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
    <View style={s.container}>
      <FlatList
        data={reimbursements}
        renderItem={renderReimbursementItem}
        keyExtractor={(item, index) => item.id || `reimb-approval-${index}`}
        contentContainerStyle={s.listContent}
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

      <ConfirmModal {...dialogProps} />
    </View>
  );
};

const styles = theme =>
  StyleSheet.create({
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
      shadowOffset: {width: 0, height: 2},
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
