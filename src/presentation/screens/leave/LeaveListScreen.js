import React, {useState, useCallback, useMemo} from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import Screen from "../../components/common/Screen";
import {useFocusEffect, useNavigation} from "@react-navigation/native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {diContainer} from "../../../di/container";
import {Logger} from "../../../infrastructure/logger/Logger";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING, SHADOWS, RADIUS} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";
import {
  getStatusBadgeConfig,
  getStatusBadgeStyles,
} from "../../../shared/utils/StatusBadgeHelper";

import {surface} from "../../theme/commonStyles";
import LeaveUsageCard from "./LeaveUsageCard";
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

  const [usageSummary, setUsageSummary] = useState(null);

  const getMyLeaveRequestsUseCase = useMemo(
    () => diContainer.resolve("GetMyLeaveRequestsUseCase"),
    [],
  );
  const getUsageSummaryUseCase = useMemo(
    () => diContainer.resolve("GetLeaveUsageSummaryUseCase"),
    [],
  );

  // Kartu pemakaian cuti; kalau gagal dimuat, kartunya disembunyikan saja.
  const loadUsageSummary = useCallback(async () => {
    try {
      setUsageSummary(await getUsageSummaryUseCase.execute());
    } catch (error) {
      logger.error("LeaveListScreen: Error loading usage summary", error);
      setUsageSummary(null);
    }
  }, [getUsageSummaryUseCase]);

  const loadLeaveRequests = useCallback(
    async (page = 1, isRefresh = false) => {
      try {
        if (page === 1) {
          logger.info("LeaveListScreen: Loading leave requests (first page)");
        } else {
          logger.info("LeaveListScreen: Loading more leave requests", {page});
        }

        const result = await getMyLeaveRequestsUseCase.execute(page, 10);

        if (isRefresh || page === 1) {
          setLeaveRequests(result.data);
          setCurrentPage(1);
        } else {
          setLeaveRequests(prev => [...prev, ...result.data]);
        }

        setHasMore(result.data.length >= 10);

        logger.info("LeaveListScreen: Leave requests loaded", {
          page,
          count: result.data.length,
          hasMore: result.data.length >= 10,
        });
      } catch (error) {
        logger.error("LeaveListScreen: Error loading leave requests", error);
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
        setIsLoadingMore(false);
      }
    },
    [getMyLeaveRequestsUseCase],
  );

  useFocusEffect(
    useCallback(() => {
      setIsLoading(true);
      setCurrentPage(1);
      setHasMore(true);
      loadLeaveRequests(1, false);
      loadUsageSummary();
    }, [loadLeaveRequests, loadUsageSummary]),
  );

  const handleRefresh = () => {
    setIsRefreshing(true);
    setCurrentPage(1);
    setHasMore(true);
    loadLeaveRequests(1, true);
    loadUsageSummary();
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
    navigation.navigate("NewLeaveRequest");
  };

  const formatDate = dateString => {
    if (!dateString) {
      return "-";
    }
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const renderLeaveItem = ({item}) => {
    const statusConfig = getStatusBadgeConfig(
      item.approvalStatus || "",
      s,
      item.rejectionLevel,
    );
    return (
      <TouchableOpacity
        style={s.leaveCard}
        onPress={() =>
          navigation.navigate("LeaveDetail", {leaveRequestId: item.id})
        }
        activeOpacity={0.7}>
        <View style={s.leaveHeader}>
          <Text style={s.leaveType}>
            {item.leaveTypeName || "Leave Request"}
          </Text>
          <View style={[s.statusBadge, statusConfig.style]}>
            <Text style={statusConfig.textStyle}>{statusConfig.text}</Text>
          </View>
        </View>

        <View style={s.leaveContent}>
          <View style={s.dateRow}>
            <Icon name="calendar" size={16} color={theme.primaryBlue} />
            <Text style={s.dateText}>
              {item.leaveRequestStart === item.leaveRequestEnd
                ? formatDate(item.leaveRequestStart)
                : `${formatDate(item.leaveRequestStart)} - ${formatDate(
                    item.leaveRequestEnd,
                  )}`}
              {item.daysCount ? ` (${item.daysCount} day(s))` : ""}
            </Text>
          </View>

          <View style={s.reasonRow}>
            <Icon name="text" size={16} color={theme.textSecondary} />
            <Text style={s.reasonText} numberOfLines={1}>
              {item.leaveRequestReason}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderFooter = () => {
    if (!isLoadingMore) {
      return null;
    }
    return (
      <View style={s.footerLoader}>
        <ActivityIndicator size="small" color={theme.primaryBlue} />
        <Text style={s.footerText}>Loading more...</Text>
      </View>
    );
  };

  const renderEmpty = () => {
    if (isLoading) {
      return null;
    }
    return (
      <View style={s.emptyContainer}>
        <Icon name="calendar-blank" size={48} color={theme.borderStrong} />
        <Text style={s.emptyText}>No leave requests found</Text>
        <Text style={s.emptySubText}>Create your first leave request</Text>
      </View>
    );
  };

  if (isLoading) {
    return (
      <Screen style={s.container}>
        <StatusBar
          barStyle={theme.isDark ? "light-content" : "dark-content"}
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
          <View style={s.headerSpacer} />
        </View>

        <View style={s.centerContainer}>
          <ActivityIndicator size="large" color={theme.primaryBlue} />
          <Text style={s.loadingText}>Loading leave requests...</Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen style={s.container}>
      <StatusBar
        barStyle={theme.isDark ? "light-content" : "dark-content"}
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
        <View style={s.headerSpacer} />
      </View>

      <FlatList
        data={leaveRequests}
        renderItem={renderLeaveItem}
        keyExtractor={item => String(item.id || item.createdAt)}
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
        ListHeaderComponent={<LeaveUsageCard summary={usageSummary} />}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmpty}
      />

      <TouchableOpacity style={s.fab} onPress={handleCreateNew}>
        <Icon name="plus" size={24} color={theme.iconOnPrimary} />
      </TouchableOpacity>
    </Screen>
  );
};

const styles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    header: {
      ...surface.header(theme),
    },
    backButton: {
      ...surface.iconButton(),
    },
    headerSpacer: {
      width: 44,
    },
    headerTitle: {
      ...surface.headerTitle(theme),
    },
    content: {
      flex: 1,
    },
    centerContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: theme.background,
    },
    loadingText: {
      marginTop: SPACING.md,
      fontSize: TYPOGRAPHY.body.fontSize,
      color: theme.textSecondary,
    },
    listContent: {
      ...surface.content(),
      padding: SPACING.md,
    },
    leaveCard: {
      backgroundColor: theme.white,
      borderRadius: RADIUS.lg,
      padding: SPACING.md,
      marginBottom: SPACING.md,
      borderWidth: 1,
      borderColor: theme.separator,
      ...SHADOWS.sm,
    },
    leaveHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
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
      borderRadius: RADIUS.full,
    },
    ...getStatusBadgeStyles(theme),
    statusText: {
      fontSize: TYPOGRAPHY.fontSize.xs,
      fontWeight: "600",
      color: theme.iconOnPrimary,
    },
    leaveContent: {
      gap: SPACING.sm,
    },
    dateRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.xs,
    },
    dateText: {
      fontSize: TYPOGRAPHY.body.fontSize,
      color: theme.text,
      fontWeight: "500",
    },
    reasonRow: {
      flexDirection: "row",
      alignItems: "flex-start",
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
      justifyContent: "center",
      alignItems: "center",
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
      alignItems: "center",
    },
    footerText: {
      marginTop: SPACING.xs,
      fontSize: TYPOGRAPHY.fontSize.sm,
      color: theme.textSecondary,
    },
    fab: {
      position: "absolute",
      right: SPACING.lg,
      bottom: SPACING.lg,
      width: 56,
      height: 56,
      borderRadius: RADIUS.full,
      backgroundColor: theme.primaryBlue,
      justifyContent: "center",
      alignItems: "center",
      ...SHADOWS.md,
    },
  });

export default LeaveListScreen;
