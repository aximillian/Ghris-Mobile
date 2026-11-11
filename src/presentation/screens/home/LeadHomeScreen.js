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

import {surface} from "../../theme/commonStyles";
import {roleLabel} from "../../../shared/utils/roleLabel";
const LeadHomeScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => styles(theme), [theme]);
  const navigation = useNavigation();
  const {dialogProps, show} = useDialog();
  useNotificationPrompt(
    show,
    "Dapatkan kabar saat Talent di Team Anda mengirim pengajuan yang perlu disetujui.",
  );

  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [pendingStats, setPendingStats] = useState({
    attendance: 0,
    leave: 0,
    reimbursement: 0,
  });

  // Get Repositories from DI container
  const authRepository = useMemo(() => diContainer.get("AuthRepository"), []);
  const getPendingAttendanceUseCase = useMemo(
    () => diContainer.get("GetPendingApprovalsUseCase"),
    [],
  );
  const getPendingLeaveUseCase = useMemo(
    () => diContainer.get("GetPendingLeaveApprovalsUseCase"),
    [],
  );
  const getPendingReimbursementUseCase = useMemo(
    () => diContainer.get("GetPendingReimbursementApprovalsUseCase"),
    [],
  );

  useEffect(() => {
    loadUserData();
  }, []);

  // Refresh pending stats when screen is focused
  useFocusEffect(
    React.useCallback(() => {
      loadPendingStats();
    }, []),
  );

  const loadUserData = async () => {
    try {
      const currentUser = await authRepository.getCurrentUser();
      setUser(currentUser);
    } catch (error) {
      console.error("Failed to load user data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadPendingStats = async () => {
    try {
      const [attendanceResult, leaveData, reimbursementData] =
        await Promise.all([
          getPendingAttendanceUseCase.execute().catch(() => ({data: []})),
          getPendingLeaveUseCase.execute().catch(() => []),
          getPendingReimbursementUseCase.execute().catch(() => []),
        ]);

      setPendingStats({
        attendance: attendanceResult.data?.length || 0,
        leave: leaveData.length,
        reimbursement: reimbursementData.length,
      });
    } catch (error) {
      console.error("Failed to load pending stats:", error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadPendingStats();
    setRefreshing(false);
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

  const totalPending =
    pendingStats.attendance + pendingStats.leave + pendingStats.reimbursement;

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
              <Text style={s.greeting}>Lead Dashboard</Text>
              <Text style={s.username} numberOfLines={1}>
                {user?.name || "User"}
              </Text>
              <Text style={s.email} numberOfLines={1}>
                {user?.email || "-"}
              </Text>
              <View style={s.roleBadge}>
                <Icon name="shield-account" size={12} color={theme.onPrimary} />
                <Text style={s.roleText}>
                  {roleLabel(user?.roleName) || "Lead"}
                </Text>
              </View>
            </View>
          </View>
          <TouchableOpacity onPress={handleLogout} style={s.settingsButton}>
            <Icon name="logout" size={22} color={theme.onPrimary} />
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
          <Text style={s.sectionTitle}>Pending Approvals</Text>

          <View style={s.statsGrid}>
            <View style={s.statCard}>
              <View style={[s.statIcon, s.tileInfo]}>
                <Icon
                  name="calendar-clock"
                  size={22}
                  color={theme.primaryBlue}
                />
              </View>
              <Text style={s.statNumber}>{pendingStats.attendance}</Text>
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
              <Text style={s.statNumber}>{pendingStats.leave}</Text>
              <Text style={s.statLabel}>Leave</Text>
            </View>

            <View style={s.statCard}>
              <View style={[s.statIcon, s.tileSuccess]}>
                <Icon name="receipt" size={22} color={theme.success} />
              </View>
              <Text style={s.statNumber}>{pendingStats.reimbursement}</Text>
              <Text style={s.statLabel}>Reimburse</Text>
            </View>
          </View>

          {totalPending > 0 && (
            <View style={s.alertBanner}>
              <Icon name="alert-circle" size={20} color={theme.warning} />
              <Text style={s.alertText}>
                You have {totalPending} pending approval
                {totalPending > 1 ? "s" : ""}
              </Text>
            </View>
          )}
        </View>

        {/* Lead Quick Actions */}
        <View style={s.quickAccessContainer}>
          <Text style={s.sectionTitle}>Lead Actions</Text>

          {/* Approval Management */}
          <TouchableOpacity
            style={s.leadActionCard}
            onPress={() => navigation.navigate("Approval")}>
            <View style={[s.actionIcon, s.actionIconBlue]}>
              <Icon name="check-decagram" size={24} color={theme.primaryBlue} />
            </View>
            <View style={s.actionContent}>
              <Text style={s.actionTitle}>Approval Center</Text>
              <Text style={s.actionDescription}>
                Review and approve attendance, leave, and reimbursements
              </Text>
            </View>
            <Icon name="chevron-right" size={22} color={theme.textTertiary} />
          </TouchableOpacity>

          {/* Team Feedback */}
          <TouchableOpacity
            style={s.leadActionCard}
            onPress={() => navigation.navigate("Feedback")}>
            <View style={[s.actionIcon, s.actionIconPurple]}>
              <Icon
                name="comment-text-multiple"
                size={24}
                color={theme.success}
              />
            </View>
            <View style={s.actionContent}>
              <Text style={s.actionTitle}>Team Feedback</Text>
              <Text style={s.actionDescription}>
                Provide feedback and assessments for team members
              </Text>
            </View>
            <Icon name="chevron-right" size={22} color={theme.textTertiary} />
          </TouchableOpacity>
        </View>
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
      marginRight: SPACING.smd,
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
      paddingVertical: 3,
      borderRadius: RADIUS.full,
      alignSelf: "flex-start",
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.xs,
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
      paddingTop: SPACING.lg,
      paddingBottom: SPACING.sm,
    },
    sectionTitle: {
      ...TYPOGRAPHY.title3,
      color: theme.textMain,
      marginBottom: SPACING.smd,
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
    // Pending = warning (B §2.4).
    alertBanner: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.warningLight,
      paddingHorizontal: SPACING.md,
      paddingVertical: SPACING.smd,
      borderRadius: RADIUS.md,
      marginTop: SPACING.smd,
      gap: SPACING.sm,
    },
    alertText: {
      ...TYPOGRAPHY.footnote,
      color: theme.warning,
      fontWeight: "600",
      flex: 1,
    },
    quickAccessContainer: {
      paddingHorizontal: SPACING.md,
      paddingTop: SPACING.md,
      paddingBottom: SPACING.xl,
    },
    leadActionCard: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.backgroundCard,
      borderRadius: RADIUS.lg,
      padding: SPACING.smd,
      minHeight: 72,
      marginBottom: SPACING.sm,
      borderWidth: 1,
      borderColor: theme.separator,
      ...SHADOWS.sm,
    },
    actionIcon: {
      width: 44,
      height: 44,
      borderRadius: RADIUS.md,
      justifyContent: "center",
      alignItems: "center",
      marginRight: SPACING.smd,
    },
    actionIconBlue: {
      backgroundColor: theme.primaryBlueLight,
    },
    actionIconPurple: {
      backgroundColor: theme.successLight,
    },
    actionContent: {
      flex: 1,
    },
    actionTitle: {
      ...TYPOGRAPHY.headline,
      fontSize: TYPOGRAPHY.fontSize.md,
      color: theme.textMain,
      marginBottom: 2,
    },
    actionDescription: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
    },
  });

export default LeadHomeScreen;
