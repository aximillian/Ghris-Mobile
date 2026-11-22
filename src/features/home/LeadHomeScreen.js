import React, {useState, useCallback, useMemo, useEffect} from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import {useNavigation, useFocusEffect} from "@react-navigation/native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import Screen from "../../presentation/components/common/Screen";
import SkeletonCards from "../../presentation/components/common/SkeletonCards";
import Avatar from "../../presentation/components/common/Avatar";
import NotificationBell from "../../presentation/components/common/NotificationBell";
import ConfirmModal from "../../presentation/components/common/ConfirmModal";
import {useDialog} from "../../presentation/hooks/useDialog";
import {
  useNotificationPrompt,
  notificationReason,
} from "../../presentation/hooks/useNotificationPrompt";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";
import {readCachedUser} from "../../shared/utils/userCache";
import {onNotificationsChanged} from "../../shared/utils/notificationEvents";
import {getUnreadCount} from "../notifications/notificationsApi";
import {getTeamMembers} from "../feedback/feedbackApi";
import {getLeadPendingCounts, getLeadStatus} from "./homeApi";
import LeadStatusCard from "./LeadStatusCard";
import ReviewNeededCard from "./ReviewNeededCard";

// Nama depan untuk sapaan, contoh "Budi Santoso" jadi "Budi".
function firstName(user) {
  if (!user || !user.name) {
    return "";
  }
  return String(user.name).trim().split(" ")[0];
}

// Hitungan Pending per jenis dan segmen Approval tujuannya.
const PENDING_ITEMS = [
  {key: "attendance", label: "Attendance", icon: "clipboard-text-outline"},
  {key: "leave", label: "Leave", icon: "calendar-blank-outline"},
  {key: "reimbursement", label: "Reimburse", icon: "receipt"},
];

// Halaman Home Lead.
function LeadHomeScreen() {
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();
  const {dialogProps, show} = useDialog();
  useNotificationPrompt(show, notificationReason("Lead"));

  const [user, setUser] = useState(null);
  const [counts, setCounts] = useState(null);
  const [leadStatus, setLeadStatus] = useState(null);
  const [reviewNeeded, setReviewNeeded] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // Jumlah notifikasi belum dibaca.
  const loadUnread = useCallback(async () => {
    try {
      setUnreadCount(await getUnreadCount());
    } catch (error) {
      // Angka lama tetap tampil.
    }
  }, []);

  // Muat ulang lonceng saat push masuk atau app kembali aktif.
  useEffect(() => {
    return onNotificationsChanged(loadUnread);
  }, [loadUnread]);

  // Muat isi Home Lead.
  const loadAll = useCallback(async () => {
    const cached = await readCachedUser();
    setUser(cached);
    try {
      setCounts(await getLeadPendingCounts());
    } catch (error) {
      // Hitungan lama tetap tampil.
    }
    try {
      setLeadStatus(await getLeadStatus());
    } catch (error) {
      // Kartu status lama tetap tampil.
    }
    try {
      const teams = await getTeamMembers();
      const members = [];
      for (const team of teams) {
        for (const member of team.members) {
          if (member.AssessmentRequested) {
            members.push({
              id: member.UserId,
              name: member.UserName,
              teamName: team.projectName,
              contractEnd: member.ContractEnd,
            });
          }
        }
      }
      setReviewNeeded(members);
    } catch (error) {
      // Daftar lama tetap tampil.
    }
    setIsLoading(false);
    setIsRefreshing(false);
  }, []);

  // Muat ulang setiap kali Home tampil.
  useFocusEffect(
    useCallback(() => {
      loadAll();
      loadUnread();
    }, [loadAll, loadUnread]),
  );

  // Tarik ke bawah untuk memuat ulang.
  function handleRefresh() {
    setIsRefreshing(true);
    loadAll();
    loadUnread();
  }

  // Kotak Pending.
  function renderPendingItem(item) {
    let count = 0;
    if (counts) {
      count = counts[item.key];
    }
    let iconColor = theme.textMuted;
    let countStyle = styles.pendingCountZero;
    if (count > 0) {
      iconColor = theme.primaryBlue;
      countStyle = styles.pendingCount;
    }
    return (
      <TouchableOpacity
        key={item.key}
        style={styles.pendingItem}
        activeOpacity={0.7}
        onPress={() =>
          navigation.navigate("Approval", {initialTabKey: item.key})
        }
        accessibilityLabel={`${item.label}, ${count} pending`}>
        <Icon name={item.icon} size={22} color={iconColor} />
        <Text style={countStyle}>{count}</Text>
        <Text style={styles.pendingLabel} numberOfLines={1}>
          {item.label}
        </Text>
      </TouchableOpacity>
    );
  }

  let barStyle = "dark-content";
  if (theme.isDark) {
    barStyle = "light-content";
  }
  let userName = "";
  let userPhoto = null;
  if (user) {
    userName = user.name;
    userPhoto = user.profilePhoto;
  }

  return (
    <Screen style={styles.container}>
      <StatusBar barStyle={barStyle} backgroundColor={theme.background} />

      {isLoading ? (
        <SkeletonCards count={3} lines={2} />
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              colors={[theme.primaryBlue]}
              tintColor={theme.primaryBlue}
            />
          }>
          <View style={styles.greetingRow}>
            <Text style={styles.greeting} numberOfLines={1}>
              Hi, {firstName(user)}
            </Text>
            <NotificationBell
              count={unreadCount}
              onPress={() => navigation.navigate("Notifications")}
            />
            <Avatar name={userName} photo={userPhoto} size={44} />
          </View>

          <LeadStatusCard leadStatus={leadStatus} />

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Pending</Text>
            <View style={styles.pendingRow}>
              {PENDING_ITEMS.map(renderPendingItem)}
            </View>
          </View>

          <TouchableOpacity
            style={styles.shortcut}
            activeOpacity={0.7}
            onPress={() => navigation.navigate("Feedback")}>
            <Icon
              name="comment-text-multiple-outline"
              size={24}
              color={theme.primaryBlue}
            />
            <Text style={styles.shortcutText}>Team feedback</Text>
            <Icon name="chevron-right" size={22} color={theme.textSecondary} />
          </TouchableOpacity>

          <ReviewNeededCard members={reviewNeeded} />
        </ScrollView>
      )}

      <ConfirmModal {...dialogProps} />
    </Screen>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    centerContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
    },
    content: {
      ...surface.content(),
      padding: SPACING.md,
      gap: SPACING.smd,
    },
    greetingRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: SPACING.sm,
      paddingVertical: SPACING.sm,
    },
    greeting: {
      ...TYPOGRAPHY.title1,
      color: theme.textMain,
      flex: 1,
    },
    card: {
      ...surface.card(theme),
      padding: SPACING.md,
    },
    sectionTitle: {
      ...TYPOGRAPHY.headline,
      color: theme.textMain,
      marginBottom: SPACING.sm,
    },
    pendingRow: {
      flexDirection: "row",
      gap: SPACING.sm,
    },
    pendingItem: {
      flex: 1,
      minHeight: 88,
      padding: SPACING.sm,
      gap: 2,
      borderRadius: RADIUS.md,
      backgroundColor: theme.backgroundSecondary,
    },
    pendingCount: {
      ...TYPOGRAPHY.title2,
      color: theme.textMain,
      marginTop: SPACING.xs,
    },
    pendingCountZero: {
      ...TYPOGRAPHY.title2,
      color: theme.textMuted,
      marginTop: SPACING.xs,
    },
    pendingLabel: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
    },
    shortcut: {
      ...surface.card(theme),
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.smd,
      padding: SPACING.md,
      minHeight: 56,
    },
    shortcutText: {
      ...TYPOGRAPHY.headline,
      color: theme.textMain,
      flex: 1,
    },
  });

export default LeadHomeScreen;
