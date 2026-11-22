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
import ConfirmModal from "../../presentation/components/common/ConfirmModal";
import ApprovalNotesModal from "../../presentation/components/common/ApprovalNotesModal";
import Snackbar from "../../presentation/components/common/Snackbar";
import {useDialog} from "../../presentation/hooks/useDialog";
import {useSnackbar} from "../../presentation/hooks/useSnackbar";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING} from "../../presentation/theme/spacing";
import {surface} from "../../presentation/theme/commonStyles";
import {getTeamAttendance} from "../attendance/attendanceApi";
import {getTeamLeaves, decideLeave} from "../leave/leaveApi";
import {getTeamReimbursements} from "../reimbursement/reimbursementApi";
import ApprovalCard from "./ApprovalCard";
import ApprovalTabBar, {SEGMENTS} from "./ApprovalTabBar";
import ApprovalEmptyState from "./ApprovalEmptyState";

// 50 baris pertama sudah cukup.
const ATTENDANCE_LIMIT = 50;

// Cek segmen dari parameter navigasi.
function segmentFromParam(key) {
  for (const segment of SEGMENTS) {
    if (segment.key === key) {
      return key;
    }
  }
  return null;
}

// Halaman Approval.
function ApprovalScreen() {
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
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
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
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

  // Muat ketiga daftar.
  const loadLists = useCallback(async () => {
    let failMessage = null;
    const newLists = {};
    try {
      newLists.attendance = await getTeamAttendance(1, ATTENDANCE_LIMIT);
    } catch (error) {
      failMessage = error.message;
    }
    try {
      newLists.leave = await getTeamLeaves();
    } catch (error) {
      failMessage = error.message;
    }
    try {
      newLists.reimbursement = await getTeamReimbursements();
    } catch (error) {
      failMessage = error.message;
    }
    setLists(previous => ({...previous, ...newLists}));
    setLoadError(failMessage);
    setIsLoading(false);
    setIsRefreshing(false);
    return failMessage;
  }, []);

  // Muat ulang setiap layar tampil.
  useFocusEffect(
    useCallback(() => {
      loadLists();
    }, [loadLists]),
  );

  // Tarik ke bawah untuk memuat ulang.
  async function handleRefresh() {
    setIsRefreshing(true);
    const failMessage = await loadLists();
    if (failMessage) {
      snackbar.showError(failMessage);
    }
  }

  // Tombol Try again setelah gagal memuat.
  function handleRetry() {
    setIsLoading(true);
    loadLists();
  }

  // Buka layar detail sesuai segmen.
  function openDetail(item) {
    if (segment === "attendance") {
      navigation.navigate("AttendanceDetail", {attendanceId: item.id});
    } else if (segment === "leave") {
      navigation.navigate("LeaveDetail", {leaveRequestId: item.id});
    } else {
      navigation.navigate("ReimbursementDetail", {reimbursementId: item.id});
    }
  }

  // Keputusan cuti dari kartu.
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
  const shownItems = [];
  for (const item of lists[segment]) {
    const isPending = item.approvalStatus === "pending";
    if (view === "pending" && isPending) {
      shownItems.push(item);
    }
    if (view === "history" && !isPending) {
      shownItems.push(item);
    }
  }

  // Satu kartu pengajuan.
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

  let barStyle = "dark-content";
  if (theme.isDark) {
    barStyle = "light-content";
  }

  return (
    <Screen style={styles.container}>
      <StatusBar barStyle={barStyle} backgroundColor={theme.white} />

      <View style={styles.header}>
        {navigation.canGoBack() ? (
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => navigation.goBack()}
            accessibilityLabel="Back">
            <Icon name="arrow-left" size={24} color={theme.textMain} />
          </TouchableOpacity>
        ) : (
          <View style={styles.iconButton} />
        )}
        <Text style={styles.headerTitle}>Approvals</Text>
        <View style={styles.iconButton} />
      </View>

      <ApprovalTabBar
        segment={segment}
        view={view}
        lists={lists}
        onSegmentChange={setSegment}
        onViewChange={setView}
      />

      {isLoading ? (
        <SkeletonCards count={4} lines={1} />
      ) : (
        <FlatList
          data={shownItems}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <ApprovalEmptyState
              loadError={loadError}
              view={view}
              onRetry={handleRetry}
            />
          }
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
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
}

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
  });

export default ApprovalScreen;
