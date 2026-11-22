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
import {SPACING} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";
import {readCachedUser} from "../../shared/utils/userCache";
import {onNotificationsChanged} from "../../shared/utils/notificationEvents";
import {getUnreadCount} from "../notifications/notificationsApi";
import {readDraft} from "../../shared/utils/drafts";
import {getAttendanceSummary} from "../attendance/attendanceApi";
import {getTalentHome} from "./homeApi";
import PlacementCard from "./PlacementCard";
import WaitingCard from "./WaitingCard";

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

// Tab tujuan tiap jenis pengajuan.
const TAB_OF = {
  attendance: "Attendance",
  leave: "Leave",
  reimbursement: "Reimbursement",
};

// Halaman Home Talent.
function HomeScreen() {
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();
  const {dialogProps, show} = useDialog();
  useNotificationPrompt(show, notificationReason("Tenaga Kerja"));

  const [user, setUser] = useState(null);
  const [summary, setSummary] = useState(null);
  const [home, setHome] = useState(null);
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

  // Muat isi Home Talent.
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

  // Buka tab Attendance kalau ada draf.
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

  // Kotak ringkasan yang menunggu.
  function renderTile(tile) {
    let count = 0;
    if (home) {
      count = home.counts[tile.key];
    }
    let countStyle = styles.tileCountZero;
    if (count > 0) {
      countStyle = styles.tileCount;
    }
    return (
      <TouchableOpacity
        key={tile.key}
        style={styles.tile}
        activeOpacity={0.7}
        onPress={() => navigation.navigate(TAB_OF[tile.key])}
        accessibilityLabel={`${tile.label}, ${count} waiting`}>
        <Icon name={tile.icon} size={22} color={theme.primaryBlue} />
        <Text style={countStyle}>{count}</Text>
        <Text style={styles.tileLabel} numberOfLines={1}>
          {tile.label}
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

          <PlacementCard summary={summary} />

          <TodayCard
            summary={summary}
            onLogWork={openForm}
            onOpenLog={id =>
              navigation.navigate("AttendanceDetail", {attendanceId: id})
            }
          />

          <View style={styles.tileRow}>{SUMMARY_TILES.map(renderTile)}</View>

          {home ? <WaitingCard waiting={home.waiting} /> : null}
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
  });

export default HomeScreen;
