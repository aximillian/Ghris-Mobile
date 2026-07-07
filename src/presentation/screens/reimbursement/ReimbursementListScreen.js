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

export const ReimbursementListScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => styles(theme), [theme]);
  const navigation = useNavigation();
  const [reimbursements, setReimbursements] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const getMyReimbursementsUseCase = useMemo(
    () => diContainer.resolve('GetMyReimbursementsUseCase'),
    [],
  );

  const loadReimbursements = async (page = 1, isRefresh = false) => {
    try {
      if (page === 1) {
        logger.info('ReimbursementListScreen: Loading reimbursements (first page)');
      } else {
        logger.info('ReimbursementListScreen: Loading more reimbursements', {page});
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

      logger.info('ReimbursementListScreen: Reimbursements loaded', {
        page,
        count: result.data.length,
        hasMore: result.data.length >= 10,
      });
    } catch (error) {
      logger.error('ReimbursementListScreen: Error loading reimbursements', error);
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
    }, []),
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

  const getTotalAmount = reimbursement => {
    // Use totalAmount from API if available, otherwise calculate from details
    return (
      reimbursement.totalAmount ||
      reimbursement.details.reduce(
        (sum, detail) => sum + detail.reimbursesAmount,
        0,
      )
    );
  };

  const handleItemPress = item => {
    navigation.navigate('ReimbursementDetail', {
      reimbursementId: item.id || '',
    });
  };

  const renderReimbursementItem = ({item}) => {
    const totalAmount = getTotalAmount(item);
    const statusConfig = getStatusBadgeConfig(
      item.approvalStatus || '',
      s,
    );

    return (
      <TouchableOpacity
        style={s.reimbursementCard}
        onPress={() => handleItemPress(item)}
        activeOpacity={0.7}>
        <View style={s.reimbursementHeader}>
          <Text style={s.reimbursementAmount}>
            {formatCurrency(totalAmount)}
          </Text>
          <View style={[s.statusBadge, statusConfig.style]}>
            <Text style={statusConfig.textStyle}>{statusConfig.text}</Text>
          </View>
        </View>

        <View style={s.reimbursementContent}>
          {item.projectName && (
            <View style={s.dateRow}>
              <Icon name="briefcase" size={16} color={theme.textSecondary} />
              <Text style={s.dateText}>{item.projectName}</Text>
            </View>
          )}

          <View style={s.dateRow}>
            <Icon name="calendar" size={16} color={theme.textSecondary} />
            <Text style={s.dateText}>
              {formatDate(item.createdAt || new Date().toISOString())}
            </Text>
          </View>

          <View style={s.detailRow}>
            <Icon name="receipt" size={16} color={theme.primaryBlue} />
            <Text style={s.detailText}>
              {item.details.length} item{item.details.length > 1 ? 's' : ''}
              {item.reimbursementFiles &&
                item.reimbursementFiles.length > 0 &&
                ` • ${item.reimbursementFiles.length} attachment${
                  item.reimbursementFiles.length > 1 ? 's' : ''
                }`}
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
        <Icon name="receipt" size={64} color={theme.textMuted} />
        <Text style={s.emptyText}>No reimbursements found</Text>
        <Text style={s.emptySubText}>
          Create your first reimbursement request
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
          <Text style={s.headerTitle}>Reimbursement</Text>
          <View style={{width: 40}} />
        </View>

        <View style={s.centerContainer}>
          <ActivityIndicator size="large" color={theme.primaryBlue} />
          <Text style={s.loadingText}>
            Loading reimbursements...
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
        <Text style={s.headerTitle}>Reimbursement</Text>
        <View style={{width: 40}} />
      </View>

      <FlatList
        data={reimbursements}
        renderItem={renderReimbursementItem}
        keyExtractor={(item, index) => item.id || `reimburse-${index}`}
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
      shadowOffset: {width: 0, height: 1},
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
      shadowOffset: {width: 0, height: 2},
      shadowOpacity: 0.25,
      shadowRadius: 4,
    },
  });

export default ReimbursementListScreen;
