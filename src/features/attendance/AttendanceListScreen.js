// Tab Attendance untuk Talent: kartu Today, ringkasan bulan ini, dan riwayat laporan kerja.
import React, {useState, useEffect, useCallback, useMemo} from "react";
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
import {
  useNavigation,
  useRoute,
  useFocusEffect,
} from "@react-navigation/native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import Screen from "../../presentation/components/common/Screen";
import SkeletonCards from "../../presentation/components/common/SkeletonCards";
import Button from "../../presentation/components/common/Button";
import MetaLine from "../../presentation/components/common/MetaLine";
import Snackbar from "../../presentation/components/common/Snackbar";
import ConfirmModal from "../../presentation/components/common/ConfirmModal";
import DraftCard from "../../presentation/components/common/DraftCard";
import {useSnackbar} from "../../presentation/hooks/useSnackbar";
import {useDialog} from "../../presentation/hooks/useDialog";
import {useDraft} from "../../presentation/hooks/useDraft";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";
import {
  getAttendanceStatusBadgeConfig,
  getStatusBadgeStyles,
} from "../../shared/utils/StatusBadgeHelper";
import {
  getAttendanceSummary,
  getMyAttendance,
  createAttendance,
} from "./attendanceApi";
import {
  formatWorkDate,
  formatWorkHours,
  formatDuration,
} from "./attendanceFormat";
import TodayCard from "../../presentation/components/common/TodayCard";

const PAGE_SIZE = 10;

const AttendanceListScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();
  const route = useRoute();
  const snackbar = useSnackbar();
  const {dialogProps, show} = useDialog();

  const [summary, setSummary] = useState(null);
  const [logs, setLogs] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState(null);

  // Muat ringkasan dan halaman pertama riwayat. Isi lama tetap tampil kalau gagal. Hasilnya pesan gagal, atau null.
  const loadFirstPage = useCallback(async () => {
    let failMessage = null;
    try {
      const firstPage = await getMyAttendance(1, PAGE_SIZE);
      setLogs(firstPage);
      setPage(1);
      setHasMore(firstPage.length >= PAGE_SIZE);
    } catch (error) {
      failMessage = error.message;
    }
    try {
      const result = await getAttendanceSummary();
      setSummary(result);
    } catch (error) {
      if (!failMessage) {
        failMessage = error.message;
      }
    }
    setLoadError(failMessage);
    setLoading(false);
    setRefreshing(false);
    return failMessage;
  }, []);

  // Draf laporan yang belum terkirim. Dikirim ulang dengan fungsi kirim yang sama dengan form.
  const drafts = useDraft({
    type: "attendance",
    send: draft => createAttendance(draft.data.form, draft.photos[0]),
    show: show,
    snackbar: snackbar,
    onSent: loadFirstPage,
  });
  const loadDraft = drafts.loadDraft;

  // Muat ulang setiap kali tab dibuka, supaya laporan baru dan draf langsung terlihat.
  useFocusEffect(
    useCallback(() => {
      loadFirstPage();
      loadDraft();
    }, [loadFirstPage, loadDraft]),
  );

  // Form mengirim pesan berhasil lewat parameter. Tampilkan sekali lalu hapus.
  const sentMessage = route.params ? route.params.sentMessage : undefined;
  const showSuccess = snackbar.showSuccess;
  useEffect(() => {
    if (sentMessage) {
      showSuccess(sentMessage);
      navigation.setParams({sentMessage: undefined});
    }
  }, [sentMessage, showSuccess, navigation]);

  // Tarik untuk refresh. Kalau gagal dan daftar sudah berisi, pesannya tampil di snackbar.
  async function handleRefresh() {
    setRefreshing(true);
    const failMessage = await loadFirstPage();
    if (failMessage && logs.length > 0) {
      snackbar.showError(failMessage);
    }
  }

  // Muat halaman berikutnya saat daftar digulir sampai bawah.
  async function handleLoadMore() {
    if (loading || loadingMore || !hasMore) {
      return;
    }
    setLoadingMore(true);
    try {
      const nextPage = page + 1;
      const more = await getMyAttendance(nextPage, PAGE_SIZE);
      setLogs(logs.concat(more));
      setPage(nextPage);
      setHasMore(more.length >= PAGE_SIZE);
    } catch (error) {
      snackbar.showError(error.message);
    } finally {
      setLoadingMore(false);
    }
  }

  // Buka form. workDateKey diisi saat melapor hari terlewat. Selama ada draf, draf dikirim dulu.
  function openForm(workDateKey) {
    drafts.guardNew(() => {
      if (workDateKey) {
        navigation.navigate("NewAttendance", {workDate: workDateKey});
      } else {
        navigation.navigate("NewAttendance");
      }
    });
  }

  function openLog(attendanceId) {
    navigation.navigate("AttendanceDetail", {attendanceId: attendanceId});
  }

  function renderMonth() {
    if (!summary) {
      return null;
    }
    const month = summary.month;
    let text = `${month.approvedDays} days · ${formatDuration(
      month.approvedMinutes,
    )}`;
    if (month.waiting > 0) {
      text = `${text} · ${month.waiting} waiting`;
    }
    return (
      <View style={s.monthCard}>
        <Text style={s.sectionLabel}>This month</Text>
        <Text style={s.monthText}>{text}</Text>
      </View>
    );
  }

  function renderDraft() {
    const draft = drafts.draft;
    if (!draft) {
      return null;
    }
    const form = draft.data.form;
    return (
      <DraftCard
        title={formatWorkDate(form.workDate)}
        lines={[
          {
            icon: "clock-outline",
            text: formatWorkHours(form.startTime, form.endTime),
          },
          {icon: "text-short", text: form.activity},
        ]}
        savedAt={draft.savedAt}
        sending={drafts.sending}
        onResend={drafts.resend}
        onDiscard={drafts.confirmDiscard}
      />
    );
  }

  function renderHeader() {
    return (
      <View style={s.headerBlock}>
        <TodayCard summary={summary} onLogWork={openForm} onOpenLog={openLog} />
        {renderDraft()}
        {renderMonth()}
        {logs.length > 0 && <Text style={s.sectionLabel}>History</Text>}
      </View>
    );
  }

  function renderLog({item}) {
    const badge = getAttendanceStatusBadgeConfig(
      item.approvalStatus,
      s,
      item.rejectionLevel,
    );
    let meta = formatWorkHours(
      item.attendanceStartTime,
      item.attendanceEndTime,
    );
    if (item.projectName) {
      meta = `${meta} · ${item.projectName}`;
    }
    return (
      <TouchableOpacity
        style={s.card}
        activeOpacity={0.7}
        onPress={() => openLog(item.id)}>
        <View style={s.cardTop}>
          <Text style={s.cardTitle} numberOfLines={1}>
            {formatWorkDate(item.workDate)}
          </Text>
          <View style={[s.statusBadge, badge.style]}>
            <Text style={badge.textStyle}>{badge.text}</Text>
          </View>
        </View>
        <MetaLine icon="clock-outline" text={meta} />
      </TouchableOpacity>
    );
  }

  function renderEmpty() {
    if (loadError) {
      return (
        <View style={s.emptyContainer}>
          <Icon name="cloud-alert" size={48} color={theme.textMuted} />
          <Text style={s.emptyText}>{loadError}</Text>
          <Button
            title="Try again"
            variant="tonal"
            onPress={() => {
              setLoading(true);
              loadFirstPage();
            }}
          />
        </View>
      );
    }
    return (
      <View style={s.emptyContainer}>
        <Icon name="clipboard-text-outline" size={48} color={theme.textMuted} />
        <Text style={s.emptyText}>No work logged yet</Text>
      </View>
    );
  }

  function renderFooter() {
    if (!loadingMore) {
      return null;
    }
    return (
      <View style={s.footerLoader}>
        <ActivityIndicator size="small" color={theme.primaryBlue} />
      </View>
    );
  }

  // Tombol + hanya untuk Talent yang bisa melapor.
  let canLog = true;
  if (summary && summary.teamMessage) {
    canLog = false;
  }
  let barStyle = "dark-content";
  if (theme.isDark) {
    barStyle = "light-content";
  }

  return (
    <Screen style={s.container}>
      <StatusBar barStyle={barStyle} backgroundColor={theme.white} />

      <View style={s.header}>
        {navigation.canGoBack() ? (
          <TouchableOpacity
            style={s.iconButton}
            onPress={() => navigation.goBack()}
            accessibilityLabel="Back">
            <Icon name="arrow-left" size={24} color={theme.textMain} />
          </TouchableOpacity>
        ) : (
          <View style={s.iconButton} />
        )}
        <Text style={s.headerTitle}>Attendance</Text>
        {canLog ? (
          <TouchableOpacity
            style={s.iconButton}
            onPress={() => openForm(null)}
            accessibilityLabel="Log work">
            <Icon name="plus" size={26} color={theme.primaryBlue} />
          </TouchableOpacity>
        ) : (
          <View style={s.iconButton} />
        )}
      </View>

      {loading ? (
        <SkeletonCards count={4} lines={1} />
      ) : (
        <FlatList
          data={logs}
          renderItem={renderLog}
          keyExtractor={item => item.id}
          contentContainerStyle={s.listContent}
          ListHeaderComponent={renderHeader()}
          ListEmptyComponent={renderEmpty}
          ListFooterComponent={renderFooter}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[theme.primaryBlue]}
              tintColor={theme.primaryBlue}
            />
          }
        />
      )}

      <ConfirmModal {...dialogProps} />
      <Snackbar {...snackbar} />
    </Screen>
  );
};

const createStyles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    header: {
      ...surface.header(theme),
    },
    iconButton: {
      ...surface.iconButton(),
    },
    headerTitle: {
      ...surface.headerTitle(theme),
    },
    centerContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
    },
    listContent: {
      ...surface.content(),
      padding: SPACING.md,
      flexGrow: 1,
    },
    headerBlock: {
      gap: SPACING.smd,
      marginBottom: SPACING.smd,
    },
    sectionLabel: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textSecondary,
    },
    monthCard: {
      ...surface.card(theme),
      padding: SPACING.md,
      gap: SPACING.xs,
    },
    monthText: {
      ...TYPOGRAPHY.headline,
      color: theme.textMain,
    },
    card: {
      ...surface.card(theme),
      padding: SPACING.md,
      marginBottom: SPACING.smd,
      gap: SPACING.sm,
    },
    cardTop: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    cardTitle: {
      ...TYPOGRAPHY.headline,
      color: theme.text,
      flex: 1,
    },
    ...getStatusBadgeStyles(theme),
    emptyContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingVertical: SPACING.xl,
      gap: SPACING.md,
    },
    emptyText: {
      ...TYPOGRAPHY.headline,
      color: theme.textSecondary,
      textAlign: "center",
    },
    footerLoader: {
      paddingVertical: SPACING.md,
      alignItems: "center",
    },
  });

export default AttendanceListScreen;
