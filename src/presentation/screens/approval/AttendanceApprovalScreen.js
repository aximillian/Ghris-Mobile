import React, {useState, useEffect, useMemo} from 'react';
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
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useNavigation, useFocusEffect} from '@react-navigation/native';
import {useAppTheme} from '../../theme/useAppTheme';
import {SPACING} from '../../theme/spacing';
import {TYPOGRAPHY} from '../../theme/typography';
import {diContainer} from '../../../di/container';
import {Logger} from '../../../infrastructure/logger/Logger';
import {PaginationPreference} from '../../../shared/utils/PaginationPreference';
import {
  getStatusBadgeConfig,
  getStatusBadgeStyles,
} from '../../../shared/utils/StatusBadgeHelper';

const AttendanceApprovalScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => styles(theme), [theme]);
  const navigation = useNavigation();
  const {dialogProps, show} = useDialog();

  const [approvals, setApprovals] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [pageLimit, setPageLimit] = useState(10);
  const [processingId, setProcessingId] = useState(null);

  const getPendingApprovalsUseCase = useMemo(
    () => diContainer.get('GetPendingApprovalsUseCase'),
    [],
  );
  const approveAttendanceUseCase = useMemo(
    () => diContainer.get('ApproveAttendanceUseCase'),
    [],
  );

  useEffect(() => {
    loadPendingApprovals();
  }, [page]);

  useFocusEffect(
    React.useCallback(() => {
      const loadData = async () => {
        try {
          const size = await PaginationPreference.getPageSize();
          setPageLimit(size);
          await loadPendingApprovals();
        } catch (error) {
          Logger.error(
            'AttendanceApprovalScreen: Error loading initial data',
            error,
          );
          setIsLoading(false);
        }
      };
      loadData();
    }, []),
  );

  const onRefresh = async () => {
    setRefreshing(true);
    setPage(1);
    await loadPendingApprovals();
    setRefreshing(false);
  };

  const loadPendingApprovals = async () => {
    try {
      setIsLoading(true);
      Logger.info('📋 Loading pending attendance approvals...');

      const result = await getPendingApprovalsUseCase.execute(page, 10);

      setApprovals(result.data);
      setTotalPages(result.totalPages);

      Logger.info('✅ Loaded', result.data.length, 'pending approvals');
    } catch (error) {
      Logger.error('❌ Failed to load pending approvals:', error);
      show({type: 'info', variant: 'error', title: 'Failed to Load', message: error.message || 'Failed to load approval data'});
    } finally {
      setIsLoading(false);
    }
  };

  const handleApproval = async (id, action) => {
    try {
      setProcessingId(id);
      Logger.info(`🔄 Processing ${action} for attendance:`, id);

      await approveAttendanceUseCase.execute({attendanceId: id, action});

      Logger.info(`✅ ${action} successful`);
      show({
        type: 'info',
        variant: 'success',
        title: 'Success',
        message: `Attendance ${action === 'approve' ? 'approved' : 'rejected'} successfully`,
        onConfirm: () => loadPendingApprovals(),
      });
    } catch (error) {
      Logger.error(`❌ Failed to ${action}:`, error);
      show({type: 'info', variant: 'error', title: 'Failed', message: error.message || `Failed to ${action === 'approve' ? 'approve' : 'reject'} attendance`});
    } finally {
      setProcessingId(null);
    }
  };

  const showApprovalDialog = (item, action) => {
    if (!item.id) {
      show({type: 'info', variant: 'error', title: 'Error', message: 'Invalid attendance ID'});
      return;
    }

    show({
      type: 'confirm',
      variant: action === 'approve' ? 'confirm' : 'warning',
      title: `${action === 'approve' ? 'Approve' : 'Reject'} Attendance`,
      message: `Are you sure you want to ${action === 'approve' ? 'approve' : 'reject'} the attendance from ${item.userName}?`,
      confirmText: action === 'approve' ? 'Approve' : 'Reject',
      confirmVariant: action === 'approve' ? 'success' : 'destructive',
      onConfirm: () => handleApproval(item.id, action),
    });
  };

  const formatDate = dateString => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatTime = timeString => {
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const renderItem = ({item}) => {
    const isProcessing = processingId === item.id;
    const statusConfig = getStatusBadgeConfig(
      item.approvalStatus || '',
      s,
    );

    return (
      <View style={s.card}>
        <View style={s.cardHeader}>
          <View style={s.employeeInfo}>
            <Icon name="account-circle" size={40} color={theme.primaryBlue} />
            <View style={s.nameContainer}>
              <Text style={s.employeeName}>{item.userName}</Text>
              <Text style={s.dateText}>{item.userEmail}</Text>
            </View>
          </View>
          <View style={[s.statusBadge, statusConfig.style]}>
            <Text style={statusConfig.textStyle}>{statusConfig.text}</Text>
          </View>
        </View>

        <View style={s.cardContent}>
          <View style={s.infoRow}>
            <Icon name="calendar" size={20} color={theme.primaryBlue} />
            <Text style={s.infoLabel}>Date:</Text>
            <Text style={s.infoValue}>
              {formatDate(item.attendanceDateTaskReceived)}
            </Text>
          </View>

          <View style={s.infoRow}>
            <Icon name="clock" size={20} color={theme.primaryBlue} />
            <Text style={s.infoLabel}>Time:</Text>
            <Text style={s.infoValue}>
              {formatTime(item.attendanceStartTime)}
              {item.attendanceEndTime &&
                ` - ${formatTime(item.attendanceEndTime)}`}
            </Text>
          </View>

          {item.projectName && (
            <View style={s.infoRow}>
              <Icon name="folder" size={20} color={theme.primaryBlue} />
              <Text style={s.infoLabel}>Project:</Text>
              <Text style={s.infoValue} numberOfLines={1}>
                {item.projectName}
              </Text>
            </View>
          )}

          {item.attendanceActivity && (
            <View style={s.infoRow}>
              <Icon name="text" size={20} color={theme.primaryBlue} />
              <Text style={s.infoLabel}>Activity:</Text>
              <Text style={s.infoValue} numberOfLines={2}>
                {item.attendanceActivity}
              </Text>
            </View>
          )}
        </View>

        <View style={s.cardActions}>
          <TouchableOpacity
            style={[
              s.actionButton,
              s.rejectButton,
              isProcessing && s.buttonDisabled,
            ]}
            onPress={() => item.id && showApprovalDialog(item, 'reject')}
            disabled={isProcessing || !item.id}>
            {isProcessing ? (
              <ActivityIndicator size="small" color={theme.white} />
            ) : (
              <>
                <Icon name="close-circle" size={20} color={theme.white} />
                <Text style={s.rejectText}>Reject</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              s.actionButton,
              s.approveButton,
              isProcessing && s.buttonDisabled,
            ]}
            onPress={() => item.id && showApprovalDialog(item, 'approve')}
            disabled={isProcessing || !item.id}>
            {isProcessing ? (
              <ActivityIndicator size="small" color={theme.white} />
            ) : (
              <>
                <Icon name="check-circle" size={20} color={theme.white} />
                <Text style={s.approveText}>Approve</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={s.container}>
      {isLoading && !refreshing ? (
        <View style={s.loadingContainer}>
          <ActivityIndicator size="large" color={theme.primaryBlue} />
          <Text style={s.loadingText}>Loading approvals...</Text>
        </View>
      ) : approvals.length > 0 ? (
        <FlatList
          data={approvals}
          renderItem={renderItem}
          keyExtractor={item => item.id || ''}
          contentContainerStyle={s.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[theme.primaryBlue]}
              tintColor={theme.primaryBlue}
            />
          }
        />
      ) : (
        <View style={s.emptyContainer}>
          <Icon
            name="clipboard-check-outline"
            size={80}
            color={theme.textSecondary}
          />

          <Text style={s.emptyText}>
            No attendance approvals pending
          </Text>
        </View>
      )}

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
      shadowOffset: {width: 0, height: 2},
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
    dateText: {
      ...TYPOGRAPHY.caption,
      color: theme.textSecondary,
      marginTop: SPACING.xs,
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
      gap: SPACING.sm,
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
    approveText: {
      ...TYPOGRAPHY.caption,
      color: theme.white,
      fontWeight: '600',
    },
    rejectText: {
      ...TYPOGRAPHY.caption,
      color: theme.white,
      fontWeight: '600',
    },
    buttonDisabled: {
      opacity: 0.6,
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
  });

export default AttendanceApprovalScreen;
