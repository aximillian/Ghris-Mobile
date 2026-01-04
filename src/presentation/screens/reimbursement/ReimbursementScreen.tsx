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
import { GetMyReimbursementsUseCase } from '../../../core/usecases/reimbursement/GetMyReimbursementsUseCase';
import { Reimbursement } from '../../../core/entities/Reimbursement';
import { Logger } from '../../../infrastructure/logger/Logger';
import { useAppTheme } from '../../theme/useAppTheme';
import { SPACING } from '../../theme/spacing';
import { TYPOGRAPHY } from '../../theme/typography';
import { RootStackParamList } from '../../navigation/types';
import { getStatusBadgeConfig, getStatusBadgeStyles } from '../../../shared/utils/StatusBadgeHelper';

const logger = Logger;

type ReimbursementScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Reimbursement'>;

export const ReimbursementScreen: React.FC = () => {
  const theme = useAppTheme();
  const navigation = useNavigation<ReimbursementScreenNavigationProp>();
  const [reimbursements, setReimbursements] = useState<Reimbursement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const getMyReimbursementsUseCase = diContainer.resolve<GetMyReimbursementsUseCase>(
    'GetMyReimbursementsUseCase'
  );

  const loadReimbursements = async (page: number = 1, isRefresh: boolean = false) => {
    try {
      if (page === 1) {
        logger.info('ReimbursementScreen: Loading reimbursements (first page)');
      } else {
        logger.info('ReimbursementScreen: Loading more reimbursements', { page });
      }
      
      const result = await getMyReimbursementsUseCase.execute(page, 10);
      
      if (isRefresh || page === 1) {
        setReimbursements(result.data);
        setCurrentPage(1);
      } else {
        setReimbursements(prev => [...prev, ...result.data]);
      }
      
      // Check if there's more data
      setHasMore(result.data.length >= 10);
      
      logger.info('ReimbursementScreen: Reimbursements loaded', { 
        page, 
        count: result.data.length,
        hasMore: result.data.length >= 10
      });
    } catch (error) {
      logger.error('ReimbursementScreen: Error loading reimbursements', error);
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
      loadReimbursements(1, false);
    }, [])
  );

  const handleRefresh = () => {
    setIsRefreshing(true);
    setCurrentPage(1);
    setHasMore(true);
    loadReimbursements(1, true);
  };

  const handleLoadMore = () => {
    if (!isLoadingMore && hasMore && !isLoading) {
      setIsLoadingMore(true);
      const nextPage = currentPage + 1;
      setCurrentPage(nextPage);
      loadReimbursements(nextPage, false);
    }
  };

  const handleCreateNew = () => {
    navigation.navigate('NewReimbursement');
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

  const getTotalAmount = (reimbursement: Reimbursement) => {
    // Use totalAmount from API if available, otherwise calculate from details
    return reimbursement.totalAmount || 
      reimbursement.details.reduce((sum, detail) => sum + detail.reimbursesAmount, 0);
  };

  const handleItemPress = (item: Reimbursement) => {
    navigation.navigate('ReimbursementDetail', { reimbursementId: item.id || '' });
  };

  const renderReimbursementItem = ({ item }: { item: Reimbursement }) => {
    const totalAmount = getTotalAmount(item);
    const statusConfig = getStatusBadgeConfig(item.approvalStatus || '', styles(theme));
    
    return (
      <TouchableOpacity 
        style={styles(theme).reimbursementCard}
        onPress={() => handleItemPress(item)}
        activeOpacity={0.7}
      >
        <View style={styles(theme).reimbursementHeader}>
          <Text style={styles(theme).reimbursementAmount}>{formatCurrency(totalAmount)}</Text>
          <View style={[styles(theme).statusBadge, statusConfig.style]}>
            <Text style={statusConfig.textStyle}>{statusConfig.text}</Text>
          </View>
        </View>
        
        <View style={styles(theme).reimbursementContent}>
          {item.projectName && (
            <View style={styles(theme).dateRow}>
              <Icon name="briefcase" size={16} color={theme.textSecondary} />
              <Text style={styles(theme).dateText}>{item.projectName}</Text>
            </View>
          )}
          
          <View style={styles(theme).dateRow}>
            <Icon name="calendar" size={16} color={theme.textSecondary} />
            <Text style={styles(theme).dateText}>
              {formatDate(item.createdAt || new Date().toISOString())}
            </Text>
          </View>
          
          <View style={styles(theme).detailRow}>
            <Icon name="receipt" size={16} color={theme.primaryBlue} />
            <Text style={styles(theme).detailText}>
              {item.details.length} item{item.details.length > 1 ? 's' : ''}
              {item.reimbursementFiles && item.reimbursementFiles.length > 0 && 
                ` • ${item.reimbursementFiles.length} attachment${item.reimbursementFiles.length > 1 ? 's' : ''}`}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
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
        <Icon name="receipt" size={64} color={theme.textMuted} />
        <Text style={styles(theme).emptyText}>No reimbursements found</Text>
        <Text style={styles(theme).emptySubText}>Create your first reimbursement request</Text>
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
          <Text style={styles(theme).headerTitle}>Reimbursement</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles(theme).centerContainer}>
          <ActivityIndicator size="large" color={theme.primaryBlue} />
          <Text style={styles(theme).loadingText}>Loading reimbursements...</Text>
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
        <Text style={styles(theme).headerTitle}>Reimbursement</Text>
        <View style={{ width: 40 }} />
      </View>

      <FlatList
        data={reimbursements}
        renderItem={renderReimbursementItem}
        keyExtractor={(item, index) => item.id || `reimburse-${index}`}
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
    borderBottomColor: theme.border,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    ...TYPOGRAPHY.h3,
    color: theme.textMain,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    ...TYPOGRAPHY.body,
    color: theme.textSecondary,
    marginTop: SPACING.md,
  },
  listContent: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: 80,
  },
  reimbursementCard: {
    backgroundColor: theme.white,
    borderRadius: 12,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  reimbursementHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  reimbursementAmount: {
    ...TYPOGRAPHY.h3,
    color: theme.textMain,
    fontWeight: '600',
  },
  statusBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: 12,
  },
  ...getStatusBadgeStyles(theme),
  statusText: {
    ...TYPOGRAPHY.caption,
    color: theme.white,
    fontWeight: '600',
  },
  reimbursementContent: {
    gap: SPACING.xs,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginBottom: SPACING.xs,
  },
  dateText: {
    ...TYPOGRAPHY.body,
    color: theme.textSecondary,
    fontSize: 13,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  detailText: {
    ...TYPOGRAPHY.body,
    color: theme.textMain,
    fontSize: 13,
    flex: 1,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xl * 3,
  },
  emptyText: {
    ...TYPOGRAPHY.h3,
    color: theme.textMuted,
    marginTop: SPACING.md,
  },
  emptySubText: {
    ...TYPOGRAPHY.body,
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

export default ReimbursementScreen;

