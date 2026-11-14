// Tab Approval untuk Lead: segmen Attendance, Leave, dan Reimbursement, masing-masing dengan Pending dan History.
import React, {useState, useEffect, useCallback, useMemo} from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  FlatList,
  TouchableOpacity,
  RefreshControl,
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
import ConfirmModal from "../../presentation/components/common/ConfirmModal";
import ApprovalNotesModal from "../../presentation/components/common/ApprovalNotesModal";
import Snackbar from "../../presentation/components/common/Snackbar";
import {useDialog} from "../../presentation/hooks/useDialog";
import {useSnackbar} from "../../presentation/hooks/useSnackbar";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS, SHADOWS} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";
import {getTeamAttendance} from "../attendance/attendanceApi";
import {getTeamLeaves, decideLeave} from "../leave/leaveApi";
import {getTeamReimbursements} from "../reimbursement/reimbursementApi";
import ApprovalCard from "./ApprovalCard";

const SEGMENTS = [
  {key: "attendance", label: "Attendance"},
  {key: "leave", label: "Leave"},
  {key: "reimbursement", label: "Reimburse"},
];

// Laporan kerja yang menunggu ada di urutan atas, jadi 50 baris pertama cukup untuk antrean dan riwayat terbaru.
const ATTENDANCE_LIMIT = 50;

// Hitung pengajuan yang masih menunggu Lead.
function countPending(list) {
  let count = 0;
  for (const item of list) {
    if (item.approvalStatus === "pending") {
      count++;
    }
  }
  return count;
}

// Cek key segmen dari parameter navigasi, contoh dari notifikasi.
function segmentFromParam(key) {
  for (const segment of SEGMENTS) {
    if (segment.key === key) {
      return key;
    }
  }
  return null;
}

const ApprovalScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();
  const route = useRoute();
  const {dialogProps, show} = useDialog();
  const snackbar = useSnackbar();

  let paramSegment = null;
  if (route.params && route.params.initialTabKey) {
    paramSegment = segmentFromParam(route.params.initialTabKey);
  }

  const [segment, setSegment] = useState(paramSegment || "attendance");
  const [view, setView] = useState("pending");
  const [lists, setLists] = useState({
    attendance: [],
    leave: [],
    reimbursement: [],
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState(null);
  // Cuti yang keputusannya sedang dikirim dari kartu.
  const [busyId, setBusyId] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);

  // Notifikasi bisa membuka layar ini lagi dengan segmen lain.
  useEffect(() => {
    if (paramSegment) {
      setSegment(paramSegment);
      setView("pending");
    }
  }, [paramSegment]);

  // Muat ketiga daftar. Satu daftar gagal tidak menghapus isi lama daftar lain.
  const loadLists = useCallback(async () => {
    let failMessage = null;
    const next = {};
    try {
      next.attendance = await getTeamAttendance(1, ATTENDANCE_LIMIT);
    } catch (error) {
      failMessage = error.message;
    }
    try {
      next.leave = await getTeamLeaves();
    } catch (error) {
      failMessage = error.message;
    }
    try {
      next.reimbursement = await getTeamReimbursements();
    } catch (error) {
      failMessage = error.message;
    }
    setLists(previous => ({...previous, ...next}));
    setLoadError(failMessage);
    setLoading(false);
    setRefreshing(false);
    return failMessage;
  }, []);

  // Muat ulang setiap kali layar tampil, supaya pengajuan yang sudah diputuskan di detail keluar dari antrean.
  useFocusEffect(
    useCallback(() => {
      loadLists();
    }, [loadLists]),
  );

  async function handleRefresh() {
    setRefreshing(true);
    const failMessage = await loadLists();
    if (failMessage) {
      snackbar.showError(failMessage);
    }
  }

  function openDetail(item) {
    if (segment === "attendance") {
      navigation.navigate("AttendanceDetail", {attendanceId: item.id});
    } else if (segment === "leave") {
      navigation.navigate("LeaveDetail", {leaveRequestId: item.id});
    } else {
      navigation.navigate("ReimbursementDetail", {reimbursementId: item.id});
    }
  }

  // Keputusan cuti dari kartu. Approve tanpa catatan, Reject lewat modal alasan.
  async function decideFromCard(item, action, notes) {
    setRejectTarget(null);
    setBusyId(item.id);
    try {
      const message = await decideLeave(item.id, action, notes, item.updatedAt);
      snackbar.showSuccess(message);
    } catch (error) {
      show({
        type: "info",
        variant: "error",
        title: "Couldn't save your decision",
        message: error.message,
      });
    } finally {
      setBusyId(null);
      loadLists();
    }
  }

  // Isi daftar segmen yang dipilih, sesuai Pending atau History.
  const shown = [];
  for (const item of lists[segment]) {
    const isPending = item.approvalStatus === "pending";
    if (view === "pending" && isPending) {
      shown.push(item);
    }
    if (view === "history" && !isPending) {
      shown.push(item);
    }
  }

  function renderItem({item}) {
    return (
      <ApprovalCard
        type={segment}
        item={item}
        busy={busyId === item.id}
        onOpen={() => openDetail(item)}
        onApprove={() => decideFromCard(item, "approve", "")}
        onReject={() => setRejectTarget(item)}
      />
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
              loadLists();
            }}
          />
        </View>
      );
    }
    let text = "You're all caught up";
    if (view === "history") {
      text = "Nothing decided yet";
    }
    return (
      <View style={s.emptyContainer}>
        <Icon name="check-circle-outline" size={48} color={theme.textMuted} />
        <Text style={s.emptyText}>{text}</Text>
      </View>
    );
  }

  function renderSegment(item) {
    const selected = segment === item.key;
    const count = countPending(lists[item.key]);
    return (
      <TouchableOpacity
        key={item.key}
        accessibilityRole="tab"
        accessibilityState={{selected: selected}}
        style={[s.segmentButton, selected && s.segmentSelected]}
        onPress={() => setSegment(item.key)}>
        <Text
          numberOfLines={1}
          style={[s.segmentLabel, selected && s.segmentLabelSelected]}>
          {item.label}
        </Text>
        {count > 0 && (
          <View style={s.countBadge}>
            <Text style={s.countText}>{count}</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  }

  function renderViewChip(key, label) {
    const selected = view === key;
    return (
      <TouchableOpacity
        style={[s.chip, selected && s.chipSelected]}
        onPress={() => setView(key)}
        accessibilityRole="button"
        accessibilityState={{selected: selected}}>
        <Text style={[s.chipText, selected && s.chipTextSelected]}>
          {label}
        </Text>
      </TouchableOpacity>
    );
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
        <Text style={s.headerTitle}>Approvals</Text>
        <View style={s.iconButton} />
      </View>

      <View style={s.tabBar}>
        <View style={s.segmented}>{SEGMENTS.map(renderSegment)}</View>
        <View style={s.chipRow}>
          {renderViewChip("pending", "Pending")}
          {renderViewChip("history", "History")}
        </View>
      </View>

      {loading ? (
        <SkeletonCards count={4} lines={1} />
      ) : (
        <FlatList
          data={shown}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          contentContainerStyle={s.listContent}
          ListEmptyComponent={renderEmpty}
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

      <ApprovalNotesModal
        visible={rejectTarget !== null}
        action="reject"
        title="Reject this leave?"
        message="Pick a reason. Your Talent will see it."
        onCancel={() => setRejectTarget(null)}
        onSubmit={notes => decideFromCard(rejectTarget, "reject", notes)}
      />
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
      borderBottomWidth: 0,
    },
    iconButton: {
      ...surface.iconButton(),
    },
    headerTitle: {
      ...surface.headerTitle(theme),
    },
    tabBar: {
      backgroundColor: theme.white,
      paddingHorizontal: SPACING.md,
      paddingBottom: SPACING.smd,
      borderBottomWidth: 1,
      borderBottomColor: theme.separator,
      gap: SPACING.sm,
    },
    segmented: {
      ...surface.content(),
      flexDirection: "row",
      backgroundColor: theme.backgroundSecondary,
      borderRadius: RADIUS.md,
      padding: 3,
    },
    segmentButton: {
      flex: 1,
      minHeight: 38,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: SPACING.xs,
      borderRadius: RADIUS.sm + 1,
      paddingHorizontal: SPACING.xs,
    },
    segmentSelected: {
      backgroundColor: theme.white,
      ...SHADOWS.sm,
    },
    segmentLabel: {
      ...TYPOGRAPHY.footnote,
      fontWeight: "600",
      color: theme.textSecondary,
    },
    segmentLabelSelected: {
      color: theme.textMain,
    },
    countBadge: {
      minWidth: 18,
      height: 18,
      borderRadius: RADIUS.full,
      paddingHorizontal: 5,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.primaryBlue,
    },
    countText: {
      fontSize: TYPOGRAPHY.fontSize.caption2,
      fontWeight: "700",
      color: theme.onPrimary,
    },
    chipRow: {
      ...surface.content(),
      flexDirection: "row",
      gap: SPACING.sm,
    },
    chip: {
      minHeight: 32,
      justifyContent: "center",
      paddingHorizontal: SPACING.smd,
      borderRadius: RADIUS.full,
      borderWidth: 1,
      borderColor: theme.border,
    },
    chipSelected: {
      backgroundColor: theme.primaryBlueLight,
      borderColor: theme.primaryBlue,
    },
    chipText: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
    },
    chipTextSelected: {
      color: theme.primaryBlue,
      fontWeight: "600",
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
    emptyContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingVertical: SPACING.xxl,
      gap: SPACING.md,
    },
    emptyText: {
      ...TYPOGRAPHY.headline,
      color: theme.textSecondary,
      textAlign: "center",
    },
  });

export default ApprovalScreen;
