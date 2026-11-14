// Home Lead: sapaan, status Team yang dipimpin, jumlah pengajuan Team yang menunggu per jenis, jalan pintas penilaian, dan anggota yang perlu dinilai.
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

// Nama depan untuk sapaan, contoh "Budi Santoso" jadi "Budi".
function firstName(user) {
  if (!user || !user.name) {
    return "";
  }
  return String(user.name).trim().split(" ")[0];
}

// Ubah tanggal "2025-08-30" jadi "30 Aug 2025".
function formatDate(value) {
  if (!value) {
    return "-";
  }
  return new Date(`${String(value).slice(0, 10)}T00:00:00`).toLocaleDateString(
    "en-GB",
    {day: "numeric", month: "short", year: "numeric"},
  );
}

// Hitungan Pending per jenis dan segmen Approval tujuannya.
const PENDING_ITEMS = [
  {key: "attendance", label: "Attendance", icon: "clipboard-text-outline"},
  {key: "leave", label: "Leave", icon: "calendar-blank-outline"},
  {key: "reimbursement", label: "Reimburse", icon: "receipt"},
];

const LeadHomeScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();
  const {dialogProps, show} = useDialog();
  useNotificationPrompt(show, notificationReason("Lead"));

  const [user, setUser] = useState(null);
  const [counts, setCounts] = useState(null);
  const [leadStatus, setLeadStatus] = useState(null);
  const [reviewNeeded, setReviewNeeded] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // Jumlah notifikasi belum dibaca untuk lonceng. Angka lama tetap tampil kalau gagal.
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

  // Muat profil tersimpan, hitungan Pending, dan anggota yang perlu dinilai. Isi lama tetap tampil kalau gagal.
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
    setLoading(false);
    setRefreshing(false);
  }, []);

  // Muat ulang setiap kali Home tampil.
  useFocusEffect(
    useCallback(() => {
      loadAll();
      loadUnread();
    }, [loadAll, loadUnread]),
  );

  function handleRefresh() {
    setRefreshing(true);
    loadAll();
    loadUnread();
  }

  function renderPendingItem(item) {
    let count = 0;
    if (counts) {
      count = counts[item.key];
    }
    return (
      <TouchableOpacity
        key={item.key}
        style={s.pendingItem}
        activeOpacity={0.7}
        onPress={() =>
          navigation.navigate("Approval", {initialTabKey: item.key})
        }
        accessibilityLabel={`${item.label}, ${count} pending`}>
        <Icon
          name={item.icon}
          size={22}
          color={count > 0 ? theme.primaryBlue : theme.textMuted}
        />
        <Text style={count > 0 ? s.pendingCount : s.pendingCountZero}>
          {count}
        </Text>
        <Text style={s.pendingLabel} numberOfLines={1}>
          {item.label}
        </Text>
      </TouchableOpacity>
    );
  }

  // Kartu status (POC-26): belum memimpin Team berupa info tonal, selain itu nama Team · jumlah Talent.
  function renderLeadStatus() {
    if (!leadStatus) {
      return null;
    }
    if (leadStatus.teams.length === 0) {
      return (
        <View style={s.infoCard}>
          <Icon
            name="information-outline"
            size={22}
            color={theme.primaryBlue}
          />
          <Text style={s.infoText}>{leadStatus.message}</Text>
        </View>
      );
    }
    return (
      <View style={s.card}>
        {leadStatus.teams.map((team, index) => (
          <View
            key={team.id}
            style={[
              s.teamRow,
              index < leadStatus.teams.length - 1 && s.reviewDivider,
            ]}>
            <Icon
              name="account-group-outline"
              size={22}
              color={theme.primaryBlue}
            />
            <Text style={s.teamText} numberOfLines={1}>
              {team.name} · {team.talentCount} Talent
            </Text>
          </View>
        ))}
      </View>
    );
  }

  function renderReviewNeeded() {
    if (reviewNeeded.length === 0) {
      return null;
    }
    return (
      <View style={s.card}>
        <Text style={s.sectionTitle}>Review needed</Text>
        {reviewNeeded.map((member, index) => (
          <TouchableOpacity
            key={`${member.id}-${member.teamName}`}
            style={[
              s.reviewRow,
              index < reviewNeeded.length - 1 && s.reviewDivider,
            ]}
            activeOpacity={0.7}
            onPress={() => navigation.navigate("Feedback")}>
            <Avatar name={member.name} size={36} />
            <View style={s.flex}>
              <Text style={s.reviewName} numberOfLines={1}>
                {member.name}
              </Text>
              <Text style={s.reviewMeta} numberOfLines={1}>
                {member.teamName} · contract ends{" "}
                {formatDate(member.contractEnd)}
              </Text>
            </View>
            <Icon name="chevron-right" size={22} color={theme.textSecondary} />
          </TouchableOpacity>
        ))}
      </View>
    );
  }

  let barStyle = "dark-content";
  if (theme.isDark) {
    barStyle = "light-content";
  }

  return (
    <Screen style={s.container}>
      <StatusBar barStyle={barStyle} backgroundColor={theme.background} />

      {loading ? (
        <SkeletonCards count={3} lines={2} />
      ) : (
        <ScrollView
          contentContainerStyle={s.content}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[theme.primaryBlue]}
              tintColor={theme.primaryBlue}
            />
          }>
          <View style={s.greetingRow}>
            <Text style={s.greeting} numberOfLines={1}>
              Hi, {firstName(user)}
            </Text>
            <NotificationBell
              count={unreadCount}
              onPress={() => navigation.navigate("Notifications")}
            />
            <Avatar
              name={user ? user.name : ""}
              photo={user ? user.profilePhoto : null}
              size={44}
            />
          </View>

          {renderLeadStatus()}

          <View style={s.card}>
            <Text style={s.sectionTitle}>Pending</Text>
            <View style={s.pendingRow}>
              {PENDING_ITEMS.map(renderPendingItem)}
            </View>
          </View>

          <TouchableOpacity
            style={s.shortcut}
            activeOpacity={0.7}
            onPress={() => navigation.navigate("Feedback")}>
            <Icon
              name="comment-text-multiple-outline"
              size={24}
              color={theme.primaryBlue}
            />
            <Text style={s.shortcutText}>Team feedback</Text>
            <Icon name="chevron-right" size={22} color={theme.textSecondary} />
          </TouchableOpacity>

          {renderReviewNeeded()}
        </ScrollView>
      )}

      <ConfirmModal {...dialogProps} />
    </Screen>
  );
};

const createStyles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    flex: {
      flex: 1,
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
    infoCard: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.smd,
      padding: SPACING.md,
      borderRadius: RADIUS.lg,
      backgroundColor: theme.primaryBlueLight,
    },
    infoText: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textMain,
      flex: 1,
    },
    teamRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.smd,
      minHeight: 44,
      paddingVertical: SPACING.xs,
    },
    teamText: {
      ...TYPOGRAPHY.headline,
      color: theme.textMain,
      flex: 1,
    },
    reviewRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.smd,
      minHeight: 56,
      paddingVertical: SPACING.sm,
    },
    reviewDivider: {
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: theme.border,
    },
    reviewName: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textMain,
    },
    reviewMeta: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
    },
  });

export default LeadHomeScreen;
