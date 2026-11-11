import React, {useState, useEffect, useMemo} from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  RefreshControl,
} from "react-native";
import Screen from "../../components/common/Screen";
import ConfirmModal from "../../components/common/ConfirmModal";
import {useDialog} from "../../hooks/useDialog";
import {useNotificationPrompt} from "../../hooks/useNotificationPrompt";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import Avatar from "../../components/common/Avatar";
import {useNavigation, useFocusEffect} from "@react-navigation/native";
import {diContainer} from "../../../di/container";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING, SHADOWS, RADIUS} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";
import {
  getStatusBadgeConfig,
  getStatusBadgeStyles,
} from "../../../shared/utils/StatusBadgeHelper";

import {surface} from "../../theme/commonStyles";
import {roleLabel} from "../../../shared/utils/roleLabel";
const HomeScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => styles(theme), [theme]);
  const navigation = useNavigation();
  const {dialogProps, show} = useDialog();
  useNotificationPrompt(
    show,
    "Dapatkan kabar saat pengajuan presensi, cuti dan reimbursement Anda disetujui atau ditolak.",
  );

  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [dashboardStats, setDashboardStats] = useState({
    attendanceApprovedLead: 0,
    reimbursementApprovedHR: 0,
    leaveApprovedHR: 0,
  });
  const [pendingAttendance, setPendingAttendance] = useState([]);
  const [pendingReimbursement, setPendingReimbursement] = useState([]);
  const [pendingLeave, setPendingLeave] = useState([]);

  // Get Repository from DI container
  const authRepository = useMemo(() => diContainer.get("AuthRepository"), []);
  const getTodayAttendanceUseCase = useMemo(
    () => diContainer.get("GetTodayAttendanceUseCase"),
    [],
  );
  const getDashboardSummaryUseCase = useMemo(
    () => diContainer.get("GetDashboardSummaryUseCase"),
    [],
  );

  useEffect(() => {
    loadUserData();
  }, []);

  // Reload attendance data and dashboard stats when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      loadTodayAttendance();
      loadDashboardStats();
    }, []),
  );

  const loadTodayAttendance = async () => {
    try {
      const attendance = await getTodayAttendanceUseCase.execute();
      setTodayAttendance(attendance);
    } catch (error) {
      console.log("No attendance today or failed to load:", error);
      setTodayAttendance(null);
    }
  };

  const loadDashboardStats = async () => {
    try {
      const dashboard = await getDashboardSummaryUseCase.execute();
      setDashboardStats(dashboard.summary);
      setPendingAttendance(dashboard.attendance || []);
      setPendingReimbursement(dashboard.reimbursement || []);
      setPendingLeave(dashboard.leave || []);
    } catch (error) {
      console.error("Failed to load dashboard stats:", error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([loadTodayAttendance(), loadDashboardStats()]);
    setRefreshing(false);
  };

  const loadUserData = async () => {
    try {
      const currentUser = await authRepository.getCurrentUser();
      setUser(currentUser);

      // Load today's attendance and dashboard stats
      try {
        const [attendance, dashboard] = await Promise.all([
          getTodayAttendanceUseCase.execute().catch(() => null),
          getDashboardSummaryUseCase.execute().catch(() => null),
        ]);

        setTodayAttendance(attendance);
        if (dashboard) {
          setDashboardStats(dashboard.summary);
          setPendingAttendance(dashboard.attendance || []);
          setPendingReimbursement(dashboard.reimbursement || []);
          setPendingLeave(dashboard.leave || []);
        }
      } catch (error) {
        console.log("Failed to load attendance or dashboard data:", error);
      }
    } catch (error) {
      console.error("Failed to load user data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkAttendance = () => {
    // Check if attendance exists for today
    if (todayAttendance) {
      const status = todayAttendance.approvalStatus?.toLowerCase();

      if (status?.includes("approved")) {
        show({
          type: "info",
          variant: "info",
          title: "Already Submitted",
          message:
            "Today's attendance has already been approved. You cannot submit again today.",
        });
        return;
      }

      if (status?.includes("pending")) {
        show({
          type: "info",
          variant: "warning",
          title: "Pending Approval",
          message:
            "Today's attendance is awaiting approval. Please wait before submitting again.",
        });
        return;
      }

      // If rejected, user can create new attendance (continue to navigation)
    }

    // Navigate to attendance screen
    navigation.navigate("NewAttendance");
  };

  const handleLogout = () => {
    show({
      type: "confirm",
      variant: "logout",
      title: "Logout",
      message: "Are you sure you want to sign out of the app?",
      confirmText: "Logout",
      confirmVariant: "destructive",
      onConfirm: async () => {
        try {
          setIsLoading(true);
          await authRepository.logout();
          await new Promise(resolve => setTimeout(resolve, 100));
          navigation.reset({index: 0, routes: [{name: "Login"}]});
        } catch (error) {
          setIsLoading(false);
          show({
            type: "info",
            variant: "error",
            title: "Logout Failed",
            message: "An error occurred. Please try again.",
          });
        }
      },
    });
  };

  if (isLoading) {
    return (
      <Screen style={s.container}>
        <View style={s.loadingContainer}>
          <ActivityIndicator size="large" color={theme.primaryBlue} />
          <Text style={s.loadingText}>Loading data...</Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen style={s.container}>
      <StatusBar barStyle="light-content" backgroundColor={theme.primaryBlue} />

      {/* Header */}
      <View style={s.header}>
        <View style={s.headerContent}>
          <View style={s.userInfo}>
            <Avatar
              name={user?.name}
              photo={user?.profilePhoto}
              size={56}
              variant="onPrimary"
              style={s.avatarContainer}
            />
            <View style={s.userTextContainer}>
              <Text style={s.greeting}>Welcome back,</Text>
              <Text style={s.username} numberOfLines={1}>
                {user?.name || "User"}
              </Text>
              <Text style={s.email} numberOfLines={1}>
                {user?.email || "-"}
              </Text>
              <View style={s.roleBadge}>
                <Text style={s.roleText}>
                  {roleLabel(user?.roleName) || "No Role"}
                </Text>
              </View>
            </View>
          </View>
          <TouchableOpacity
            onPress={handleLogout}
            style={s.settingsButton}
            accessibilityLabel="Logout">
            <Icon name="logout" size={22} color={theme.iconOnPrimary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Main Content */}
      <ScrollView
        style={s.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[theme.primaryBlue]}
            tintColor={theme.primaryBlue}
          />
        }>
        {/* Stats Overview */}
        <View style={s.statsContainer}>
          <View style={s.statsGrid}>
            <View style={s.statCard}>
              <View style={[s.statIcon, s.tileInfo]}>
                <Icon
                  name="calendar-check"
                  size={22}
                  color={theme.primaryBlue}
                />
              </View>
              <Text style={s.statNumber}>
                {dashboardStats.attendanceApprovedLead}
              </Text>
              <Text style={s.statLabel}>Attendance</Text>
            </View>

            <View style={s.statCard}>
              <View style={[s.statIcon, s.tileWarning]}>
                <Icon
                  name="file-document-outline"
                  size={22}
                  color={theme.warning}
                />
              </View>
              <Text style={s.statNumber}>{dashboardStats.leaveApprovedHR}</Text>
              <Text style={s.statLabel}>Leave</Text>
            </View>

            <View style={s.statCard}>
              <View style={[s.statIcon, s.tileSuccess]}>
                <Icon name="receipt" size={22} color={theme.success} />
              </View>
              <Text style={s.statNumber}>
                {dashboardStats.reimbursementApprovedHR}
              </Text>
              <Text style={s.statLabel}>Reimburse</Text>
            </View>
          </View>
        </View>

        {/* Pending Attendance */}
        {pendingAttendance.length > 0 && (
          <View style={s.listContainer}>
            <View style={s.listHeader}>
              <Text style={s.listTitle}>My Attendance</Text>
            </View>
            {pendingAttendance.map((item, index) => {
              const statusConfig = getStatusBadgeConfig(item.ApprovalStatus, s);
              const formatTime = timeString => {
                const [hours, minutes] = timeString.split(":");
                const hour = parseInt(hours);
                const ampm = hour >= 12 ? "PM" : "AM";
                const displayHour = hour % 12 || 12;
                return `${displayHour}:${minutes} ${ampm}`;
              };

              return (
                <TouchableOpacity
                  key={item.AttendanceId || index}
                  style={s.listItem}
                  onPress={() =>
                    navigation.navigate("AttendanceDetail", {
                      attendanceId: item.AttendanceId,
                    })
                  }>
                  <View style={[s.listItemIconContainer, s.tileInfo]}>
                    <Icon name="calendar" size={22} color={theme.primaryBlue} />
                  </View>
                  <View style={s.listItemContent}>
                    <View style={s.listItemHeader}>
                      <Text style={s.listItemDate}>
                        {new Date(
                          item.AttendanceDateTaskReceived,
                        ).toLocaleDateString("id-ID", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </Text>
                      {item.ApprovalStatus && (
                        <View style={[s.statusBadge, statusConfig.style]}>
                          <Text style={statusConfig.textStyle}>
                            {statusConfig.text}
                          </Text>
                        </View>
                      )}
                    </View>
                    <Text style={s.listItemTime}>
                      {formatTime(item.AttendanceStartTime)} -{" "}
                      {item.AttendanceEndTime
                        ? formatTime(item.AttendanceEndTime)
                        : "-"}
                    </Text>
                    {item.project?.ProjectName && (
                      <Text style={s.listItemProject} numberOfLines={1}>
                        {item.project.ProjectName}
                      </Text>
                    )}
                    {item.AttendanceActivity && (
                      <Text style={s.listItemActivity} numberOfLines={1}>
                        {item.AttendanceActivity}
                      </Text>
                    )}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* Pending Reimbursement */}
        {pendingReimbursement.length > 0 && (
          <View style={s.listContainer}>
            <View style={s.listHeader}>
              <Text style={s.listTitle}>My Reimbursement</Text>
            </View>
            {pendingReimbursement.map((item, index) => {
              const statusConfig = getStatusBadgeConfig(item.ApprovalStatus, s);
              return (
                <View key={item.ReimbursesId || index} style={s.listItem}>
                  <View style={[s.listItemIconContainer, s.tileSuccess]}>
                    <Icon name="cash" size={22} color={theme.success} />
                  </View>
                  <View style={s.listItemContent}>
                    <Text style={s.listItemTitle}>
                      Rp{" "}
                      {parseFloat(item.TotalReimbursesAmount).toLocaleString(
                        "id-ID",
                      )}
                    </Text>
                    <Text style={s.listItemSubtitle}>
                      {item.project?.ProjectName || "Team"}
                    </Text>
                    <Text style={s.listItemDate}>
                      {new Date(item.createdAt).toLocaleDateString("id-ID")}
                    </Text>
                  </View>
                  <View style={[s.statusBadge, statusConfig.style]}>
                    <Text style={statusConfig.textStyle}>
                      {statusConfig.text}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* Pending Leave */}
        {pendingLeave.length > 0 && (
          <View style={s.listContainer}>
            <View style={s.listHeader}>
              <Text style={s.listTitle}>My Leave</Text>
            </View>
            {pendingLeave.map((item, index) => {
              const statusConfig = getStatusBadgeConfig(item.ApprovalStatus, s);
              return (
                <View key={item.LeaveRequestId || index} style={s.listItem}>
                  <View style={[s.listItemIconContainer, s.tileWarning]}>
                    <Icon
                      name="calendar-remove"
                      size={22}
                      color={theme.warning}
                    />
                  </View>
                  <View style={s.listItemContent}>
                    <Text style={s.listItemTitle}>
                      {item.LeaveRequestReason}
                    </Text>
                    <Text style={s.listItemSubtitle}>
                      {item.project?.ProjectName || "Team"}
                    </Text>
                    <Text style={s.listItemDate}>
                      {new Date(item.LeaveRequestStart).toLocaleDateString(
                        "id-ID",
                      )}{" "}
                      -{" "}
                      {new Date(item.LeaveRequestEnd).toLocaleDateString(
                        "id-ID",
                      )}
                    </Text>
                  </View>
                  <View style={[s.statusBadge, statusConfig.style]}>
                    <Text style={statusConfig.textStyle}>
                      {statusConfig.text}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* Empty State */}
        {pendingAttendance.length === 0 &&
          pendingReimbursement.length === 0 &&
          pendingLeave.length === 0 && (
            <View style={s.emptyStateContainer}>
              <Icon
                name="check-circle-outline"
                size={48}
                color={theme.borderStrong}
              />

              <Text style={s.emptyStateTitle}>All Clear!</Text>
              <Text style={s.emptyStateMessage}>
                You have no pending requests at the moment
              </Text>
            </View>
          )}
      </ScrollView>

      <ConfirmModal {...dialogProps} />
    </Screen>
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
      justifyContent: "center",
      alignItems: "center",
    },
    loadingText: {
      ...TYPOGRAPHY.body,
      color: theme.textSecondary,
      marginTop: SPACING.md,
    },
    header: {
      backgroundColor: theme.primaryBlue,
      paddingTop: SPACING.md,
      paddingBottom: SPACING.lg,
      paddingHorizontal: SPACING.mlg,
    },
    headerContent: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    userInfo: {
      flexDirection: "row",
      alignItems: "center",
      flex: 1,
      paddingRight: SPACING.sm,
    },
    avatarContainer: {
      marginRight: SPACING.sm,
    },
    userTextContainer: {
      flex: 1,
    },
    greeting: {
      ...TYPOGRAPHY.footnote,
      color: theme.onPrimaryMuted,
    },
    username: {
      ...TYPOGRAPHY.title3,
      color: theme.onPrimary,
      marginVertical: 2,
    },
    email: {
      ...TYPOGRAPHY.footnote,
      color: theme.onPrimaryMuted,
      marginBottom: SPACING.xs,
    },
    roleBadge: {
      backgroundColor: theme.onPrimaryFill,
      paddingHorizontal: SPACING.sm,
      paddingVertical: 2,
      borderRadius: RADIUS.full,
      alignSelf: "flex-start",
    },
    roleText: {
      ...TYPOGRAPHY.caption,
      fontWeight: "600",
      color: theme.onPrimary,
    },
    settingsButton: {
      backgroundColor: theme.onPrimaryFill,
      width: 44,
      height: 44,
      borderRadius: RADIUS.full,
      justifyContent: "center",
      alignItems: "center",
    },
    content: {
      ...surface.content(),
      flex: 1,
    },
    statsContainer: {
      paddingHorizontal: SPACING.md,
      paddingTop: SPACING.mlg,
      paddingBottom: SPACING.sm,
    },
    statsGrid: {
      flexDirection: "row",
      justifyContent: "space-between",
      gap: SPACING.sm,
    },
    // Kartu statistik (B §8): kartu putih + ikon dalam kotak tonal.
    statCard: {
      flex: 1,
      minWidth: 0,
      backgroundColor: theme.backgroundCard,
      borderRadius: RADIUS.lg,
      padding: SPACING.smd,
      borderWidth: 1,
      borderColor: theme.separator,
      ...SHADOWS.sm,
    },
    statIcon: {
      width: 36,
      height: 36,
      borderRadius: RADIUS.md,
      alignItems: "center",
      justifyContent: "center",
    },
    statNumber: {
      ...TYPOGRAPHY.title1,
      color: theme.textMain,
      marginTop: SPACING.smd,
    },
    statLabel: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
    },
    tileInfo: {
      backgroundColor: theme.primaryBlueLight,
    },
    tileWarning: {
      backgroundColor: theme.warningLight,
    },
    tileSuccess: {
      backgroundColor: theme.successLight,
    },
    listContainer: {
      paddingHorizontal: SPACING.md,
      paddingTop: SPACING.md,
      paddingBottom: SPACING.md,
    },
    listHeader: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: SPACING.md,
      gap: SPACING.sm,
    },
    listTitle: {
      ...TYPOGRAPHY.title3,
      color: theme.textMain,
    },
    listItem: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.backgroundCard,
      borderRadius: RADIUS.lg,
      padding: SPACING.smd,
      marginBottom: SPACING.sm,
      borderWidth: 1,
      borderColor: theme.separator,
      ...SHADOWS.sm,
    },
    listItemIconContainer: {
      width: 44,
      height: 44,
      borderRadius: RADIUS.md,
      justifyContent: "center",
      alignItems: "center",
      marginRight: SPACING.smd,
    },
    listItemContent: {
      flex: 1,
      justifyContent: "center",
    },
    listItemHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 4,
    },
    listItemDate: {
      ...TYPOGRAPHY.headline,
      fontSize: TYPOGRAPHY.fontSize.md,
      color: theme.textMain,
      flex: 1,
    },
    listItemTime: {
      ...TYPOGRAPHY.footnote,
      color: theme.textBody,
    },
    listItemProject: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
      marginTop: 2,
    },
    listItemActivity: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
      marginTop: 2,
    },
    listItemTitle: {
      ...TYPOGRAPHY.body,
      fontWeight: "600",
      color: theme.text,
      marginBottom: 4,
    },
    listItemSubtitle: {
      ...TYPOGRAPHY.caption,
      color: theme.textSecondary,
      marginBottom: 2,
    },
    statusBadge: {
      paddingHorizontal: SPACING.sm,
      paddingVertical: 4,
      borderRadius: RADIUS.full,
      marginLeft: SPACING.sm,
    },
    ...getStatusBadgeStyles(theme),
    emptyStateContainer: {
      alignItems: "center",
      paddingVertical: SPACING.xxl * 2,
      paddingHorizontal: SPACING.lg,
    },
    emptyStateTitle: {
      ...TYPOGRAPHY.headline,
      color: theme.textMain,
      marginTop: SPACING.md,
      marginBottom: SPACING.xs,
    },
    emptyStateMessage: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
      textAlign: "center",
    },
  });

export default HomeScreen;
