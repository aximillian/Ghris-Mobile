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
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useAppTheme } from '../../theme/useAppTheme';
import { SPACING } from '../../theme/spacing';
import { TYPOGRAPHY } from '../../theme/typography';
import { diContainer } from '../../../di/container';
import { GetPendingApprovalsUseCase } from '../../../core/usecases/attendance/GetPendingApprovalsUseCase';
import { ApproveAttendanceUseCase } from '../../../core/usecases/attendance/ApproveAttendanceUseCase';
import { Attendance } from '../../../core/entities/Attendance';
import { Logger } from '../../../infrastructure/logger/Logger';
import { PaginationPreference } from '../../../shared/utils/PaginationPreference';
import { getStatusBadgeConfig, getStatusBadgeStyles } from '../../../shared/utils/StatusBadgeHelper';

const AttendanceApprovalScreen: React.FC = () => {
  const theme = useAppTheme();
  const navigation = useNavigation();

  const [approvals, setApprovals] = useState<Attendance[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [pageLimit, setPageLimit] = useState(10);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const getPendingApprovalsUseCase = diContainer.get<GetPendingApprovalsUseCase>('GetPendingApprovalsUseCase');
  const approveAttendanceUseCase = diContainer.get<ApproveAttendanceUseCase>('ApproveAttendanceUseCase');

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
          Logger.error('AttendanceApprovalScreen: Error loading initial data', error);
          setIsLoading(false);
        }
      };
      loadData();
    }, [])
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
    } catch (error: any) {
      Logger.error('❌ Failed to load pending approvals:', error);
      Alert.alert('Error', error.message || 'Failed to load pending approvals');
    } finally {
      setIsLoading(false);
    }
  };

  const handleApproval = async (id: string, action: 'approve' | 'reject') => {
    try {
      setProcessingId(id);
      Logger.info(`🔄 Processing ${action} for attendance:`, id);

      await approveAttendanceUseCase.execute({ attendanceId: id, action });

      Logger.info(`✅ ${action} successful`);
      Alert.alert(
        'Success',
        `Attendance ${action === 'approve' ? 'approved' : 'rejected'} successfully`,
        [{ text: 'OK', onPress: () => loadPendingApprovals() }]
      );
    } catch (error: any) {
      Logger.error(`❌ Failed to ${action}:`, error);
      Alert.alert('Error', error.message || `Failed to ${action} attendance`);
    } finally {
      setProcessingId(null);
    }
  };

  const showApprovalDialog = (item: Attendance, action: 'approve' | 'reject') => {
    if (!item.id) {
      Alert.alert('Error', 'Invalid attendance ID');
      return;
    }
    
    Alert.alert(
      `${action === 'approve' ? 'Approve' : 'Reject'} Attendance`,
      `Are you sure you want to ${action} attendance from ${item.userName}?`,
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

  const formatTime = (timeString: string) => {
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const renderItem = ({ item }: { item: Attendance }) => {
    const isProcessing = processingId === item.id;
    const statusConfig = getStatusBadgeConfig(item.approvalStatus || '', styles(theme));

    return (
      <View style={styles(theme).card}>
        <View style={styles(theme).cardHeader}>
          <View style={styles(theme).employeeInfo}>
            <Icon name="account-circle" size={40} color={theme.primaryBlue} />
            <View style={styles(theme).nameContainer}>
              <Text style={styles(theme).employeeName}>{item.userName}</Text>
              <Text style={styles(theme).dateText}>{item.userEmail}</Text>
            </View>
          </View>
          <View style={[styles(theme).statusBadge, statusConfig.style]}>
            <Text style={statusConfig.textStyle}>{statusConfig.text}</Text>
          </View>
        </View>

        <View style={styles(theme).cardContent}>
          <View style={styles(theme).infoRow}>
            <Icon name="calendar" size={20} color={theme.primaryBlue} />
            <Text style={styles(theme).infoLabel}>Date:</Text>
            <Text style={styles(theme).infoValue}>{formatDate(item.attendanceDateTaskReceived)}</Text>
          </View>

          <View style={styles(theme).infoRow}>
            <Icon name="clock" size={20} color={theme.primaryBlue} />
            <Text style={styles(theme).infoLabel}>Time:</Text>
            <Text style={styles(theme).infoValue}>
              {formatTime(item.attendanceStartTime)}
              {item.attendanceEndTime && ` - ${formatTime(item.attendanceEndTime)}`}
            </Text>
          </View>

          {item.projectName && (
            <View style={styles(theme).infoRow}>
              <Icon name="folder" size={20} color={theme.primaryBlue} />
              <Text style={styles(theme).infoLabel}>Project:</Text>
              <Text style={styles(theme).infoValue} numberOfLines={1}>{item.projectName}</Text>
            </View>
          )}

          {item.attendanceActivity && (
            <View style={styles(theme).infoRow}>
              <Icon name="text" size={20} color={theme.primaryBlue} />
              <Text style={styles(theme).infoLabel}>Activity:</Text>
              <Text style={styles(theme).infoValue} numberOfLines={2}>{item.attendanceActivity}</Text>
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
                <Text style={styles(theme).rejectText}>Reject</Text>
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
                <Text style={styles(theme).approveText}>Approve</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles(theme).container}>
      {isLoading && !refreshing ? (
        <View style={styles(theme).loadingContainer}>
          <ActivityIndicator size="large" color={theme.primaryBlue} />
          <Text style={styles(theme).loadingText}>Loading approvals...</Text>
        </View>
      ) : approvals.length > 0 ? (
        <FlatList
          data={approvals}
          renderItem={renderItem}
          keyExtractor={item => item.id || ''}
          contentContainerStyle={styles(theme).listContent}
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
        <View style={styles(theme).emptyContainer}>
          <Icon name="clipboard-check-outline" size={80} color={theme.textSecondary} />
          <Text style={styles(theme).emptyText}>No attendance approvals pending</Text>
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

