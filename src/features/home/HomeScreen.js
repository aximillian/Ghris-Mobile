// Home Talent: sapaan, status penempatan, kartu Today, jumlah pengajuan yang menunggu per jenis, dan daftar yang menunggu.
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
import TodayCard from "../../presentation/components/common/TodayCard";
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
import {
  getStatusBadgeConfig,
  getAttendanceStatusBadgeConfig,
  getStatusBadgeStyles,
} from "../../shared/utils/StatusBadgeHelper";
import {readCachedUser} from "../../shared/utils/userCache";
import {onNotificationsChanged} from "../../shared/utils/notificationEvents";
import {getUnreadCount} from "../notifications/notificationsApi";
import {readDraft} from "../../shared/utils/drafts";
import {getAttendanceSummary} from "../attendance/attendanceApi";
import {getTalentHome} from "./homeApi";

// Nama depan untuk sapaan, contoh "Budi Santoso" jadi "Budi".
function firstName(user) {
  if (!user || !user.name) {
    return "";
  }
  return String(user.name).trim().split(" ")[0];
}

// Ringkasan per jenis: judul, ikon, dan tab tujuannya.
const SUMMARY_TILES = [
  {key: "attendance", label: "Attendance", icon: "clipboard-text-outline"},
  {key: "leave", label: "Leave", icon: "calendar-blank-outline"},
  {key: "reimbursement", label: "Reimburse", icon: "receipt"},
];

// Tab dan layar detail tiap jenis pengajuan.
const TAB_OF = {
  attendance: "Attendance",
  leave: "Leave",
  reimbursement: "Reimbursement",
};

const HomeScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();
  const {dialogProps, show} = useDialog();
  useNotificationPrompt(show, notificationReason("Tenaga Kerja"));

  const [user, setUser] = useState(null);
  const [summary, setSummary] = useState(null);
  const [home, setHome] = useState(null);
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

  // Muat profil tersimpan, ringkasan Today, dan pengajuan yang menunggu. Isi lama tetap tampil kalau gagal.
  const loadAll = useCallback(async () => {
    const cached = await readCachedUser();
    setUser(cached);
    try {
      setSummary(await getAttendanceSummary());
    } catch (error) {
      // Kartu Today disembunyikan saja kalau gagal dimuat.
    }
    try {
      setHome(await getTalentHome());
    } catch (error) {
      // Ringkasan lama tetap tampil.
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

  // Selama ada draf laporan, buka tab Attendance supaya draf dikirim dulu.
  async function openForm(workDateKey) {
    const draft = await readDraft("attendance");
    if (draft) {
      navigation.navigate("Attendance");
    } else if (workDateKey) {
      navigation.navigate("NewAttendance", {workDate: workDateKey});
    } else {
      navigation.navigate("NewAttendance");
    }
  }

  function openDetail(item) {
    if (item.type === "attendance") {
      navigation.navigate("AttendanceDetail", {attendanceId: item.id});
    } else if (item.type === "leave") {
      navigation.navigate("LeaveDetail", {leaveRequestId: item.id});
    } else {
      navigation.navigate("ReimbursementDetail", {reimbursementId: item.id});
    }
  }

  function renderTile(tile) {
    let count = 0;
    if (home) {
      count = home.counts[tile.key];
    }
    return (
      <TouchableOpacity
        key={tile.key}
        style={s.tile}
        activeOpacity={0.7}
        onPress={() => navigation.navigate(TAB_OF[tile.key])}
        accessibilityLabel={`${tile.label}, ${count} waiting`}>
        <Icon name={tile.icon} size={22} color={theme.primaryBlue} />
        <Text style={count > 0 ? s.tileCount : s.tileCountZero}>{count}</Text>
        <Text style={s.tileLabel} numberOfLines={1}>
          {tile.label}
        </Text>
      </TouchableOpacity>
    );
  }

  function renderWaitingItem(item, index, list) {
    let badge;
    if (item.type === "attendance") {
      badge = getAttendanceStatusBadgeConfig(item.approvalStatus, s, null);
    } else {
      badge = getStatusBadgeConfig(item.approvalStatus, s, null);
    }
    const isLast = index === list.length - 1;
    return (
      <TouchableOpacity
        key={`${item.type}-${item.id}`}
        style={[s.waitingRow, !isLast && s.waitingDivider]}
        activeOpacity={0.7}
        onPress={() => openDetail(item)}>
        <View style={s.flex}>
          <Text style={s.waitingTitle}>{item.title}</Text>
          <Text style={s.waitingDetail}>{item.detail}</Text>
        </View>
        <View style={[s.statusBadge, badge.style]}>
          <Text style={badge.textStyle}>{badge.text}</Text>
        </View>
      </TouchableOpacity>
    );
  }

  // Kartu status penempatan (POC-22): Available berupa info tonal, di Team menyebut nama Team dan Lead.
  function renderPlacement() {
    if (!summary) {
      return null;
    }
    if (summary.available) {
      return (
        <View style={s.availableCard}>
          <Icon
            name="information-outline"
            size={22}
            color={theme.primaryBlue}
          />
          <Text style={s.availableText}>{summary.placementMessage}</Text>
        </View>
      );
    }
    let leadText = "Your team";
    if (summary.leadName) {
      leadText = `Lead: ${summary.leadName}`;
    }
    return (
      <View style={[s.card, s.placementRow]}>
        <Icon
          name="account-group-outline"
          size={22}
          color={theme.primaryBlue}
        />
        <View style={s.flex}>
          <Text style={s.waitingTitle} numberOfLines={1}>
            {summary.teamName}
          </Text>
          <Text style={s.waitingDetail} numberOfLines={1}>
            {leadText}
          </Text>
        </View>
      </View>
    );
  }

  function renderWaiting() {
    if (!home) {
      return null;
    }
    return (
      <View style={s.card}>
        <Text style={s.sectionTitle}>Waiting for approval</Text>
        {home.waiting.length === 0 ? (
          <Text style={s.emptyText}>
            Nothing waiting. You're all caught up.
          </Text>
        ) : (
          home.waiting.map(renderWaitingItem)
        )}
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

          {renderPlacement()}

          <TodayCard
            summary={summary}
            onLogWork={openForm}
            onOpenLog={id =>
              navigation.navigate("AttendanceDetail", {attendanceId: id})
            }
          />

          <View style={s.tileRow}>{SUMMARY_TILES.map(renderTile)}</View>

          {renderWaiting()}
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
    tileRow: {
      flexDirection: "row",
      gap: SPACING.sm,
    },
    tile: {
      ...surface.card(theme),
      flex: 1,
      padding: SPACING.smd,
      gap: 2,
    },
    tileCount: {
      ...TYPOGRAPHY.title2,
      color: theme.textMain,
      marginTop: SPACING.xs,
    },
    tileCountZero: {
      ...TYPOGRAPHY.title2,
      color: theme.textMuted,
      marginTop: SPACING.xs,
    },
    tileLabel: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
    },
    card: {
      ...surface.card(theme),
      padding: SPACING.md,
    },
    placementRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.smd,
    },
    availableCard: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.smd,
      padding: SPACING.md,
      borderRadius: RADIUS.lg,
      backgroundColor: theme.primaryBlueLight,
    },
    availableText: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textMain,
      flex: 1,
    },
    sectionTitle: {
      ...TYPOGRAPHY.headline,
      color: theme.textMain,
      marginBottom: SPACING.xs,
    },
    emptyText: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textSecondary,
      paddingVertical: SPACING.sm,
    },
    waitingRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.sm,
      minHeight: 52,
      paddingVertical: SPACING.sm,
    },
    waitingDivider: {
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: theme.border,
    },
    waitingTitle: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textMain,
    },
    waitingDetail: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
    },
    ...getStatusBadgeStyles(theme),
  });

export default HomeScreen;
