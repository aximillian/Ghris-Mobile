import React, {useState, useEffect, useCallback, useRef} from "react";
import {
  useNavigation,
  useRoute,
  useFocusEffect,
} from "@react-navigation/native";
import Screen from "../../presentation/components/common/Screen";
import ScreenHeader from "../../presentation/components/common/ScreenHeader";
import PagedList from "../../presentation/components/common/PagedList";
import ConfirmModal from "../../presentation/components/common/ConfirmModal";
import ApprovalNotesModal from "../../presentation/components/common/ApprovalNotesModal";
import Snackbar from "../../presentation/components/common/Snackbar";
import {backHandlerFor} from "../../presentation/navigation/NavigationService";
import {useDialog} from "../../presentation/hooks/useDialog";
import {useSnackbar} from "../../presentation/hooks/useSnackbar";
import {usePagedList} from "../../presentation/hooks/usePagedList";
import {getTeamAttendance} from "../attendance/attendanceApi";
import {getTeamLeaves, decideLeave} from "../leave/leaveApi";
import {getTeamReimbursements} from "../reimbursement/reimbursementApi";
import {getLeadPendingCounts} from "../home/homeApi";
import ApprovalCard from "./ApprovalCard";
import ApprovalTabBar, {SEGMENTS} from "./ApprovalTabBar";

const PAGE_SIZE = 10;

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
  const navigation = useNavigation();
  const route = useRoute();
  const {dialogProps, show} = useDialog();
  const snackbar = useSnackbar();
  const showCountError = snackbar.showError;

  let paramSegment = null;
  if (route.params && route.params.initialTabKey) {
    paramSegment = segmentFromParam(route.params.initialTabKey);
  }

  const [segment, setSegment] = useState(paramSegment || "attendance");
  const [view, setView] = useState("pending");
  const [counts, setCounts] = useState({
    attendance: 0,
    leave: 0,
    reimbursement: 0,
  });
  // Cuti yang keputusannya sedang dikirim dari kartu.
  const [busyId, setBusyId] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const listRef = useRef(null);
  const offsets = useRef({});

  // Ambil satu halaman dari segmen dan tampilan yang aktif.
  function readPage(page) {
    if (segment === "attendance") {
      return getTeamAttendance(page, PAGE_SIZE, view);
    }
    if (segment === "leave") {
      return getTeamLeaves(page, PAGE_SIZE, view);
    }
    return getTeamReimbursements(page, PAGE_SIZE, view);
  }
  const listKey = `${segment}:${view}`;
  const list = usePagedList(listKey, readPage);
  const reload = list.reload;

  // Notifikasi bisa membuka layar ini lagi dengan segmen lain.
  useEffect(() => {
    if (paramSegment) {
      setSegment(paramSegment);
      setView("pending");
    }
  }, [paramSegment]);

  // Hitungan berasal dari seluruh antrean di Service.
  const loadCounts = useCallback(async () => {
    try {
      setCounts(await getLeadPendingCounts());
    } catch (error) {
      showCountError(error.message);
    }
  }, [showCountError]);

  // Muat ulang setiap layar tampil atau segmen berganti.
  useFocusEffect(
    useCallback(() => {
      reload();
      loadCounts();
    }, [reload, loadCounts]),
  );

  // Tarik ke bawah untuk memuat ulang.
  function handleRefresh() {
    list.refresh();
    loadCounts();
  }

  // Ingat posisi gulir tiap segmen.
  function handleScroll(event) {
    offsets.current[listKey] = event.nativeEvent.contentOffset.y;
  }

  // Kembalikan posisi gulir setelah isi segmen tampil.
  function restoreScroll() {
    if (listRef.current && offsets.current[listKey]) {
      listRef.current.scrollToOffset({
        offset: offsets.current[listKey],
        animated: false,
      });
    }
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
    }
    setBusyId(null);
    reload();
    loadCounts();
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

  let emptyTitle = "You're all caught up";
  if (view === "history") {
    emptyTitle = "Nothing decided yet";
  }

  return (
    <Screen>
      <ScreenHeader title="Approvals" onBack={backHandlerFor(navigation)} />

      <ApprovalTabBar
        segment={segment}
        view={view}
        counts={counts}
        onSegmentChange={setSegment}
        onViewChange={setView}
      />

      <PagedList
        key={listKey}
        list={list}
        listRef={listRef}
        renderItem={renderItem}
        onRefresh={handleRefresh}
        onScroll={handleScroll}
        onContentSizeChange={restoreScroll}
        emptyIcon="check-circle-outline"
        emptyTitle={emptyTitle}
      />

      <ApprovalNotesModal
        visible={rejectTarget !== null}
        action="reject"
        title="Reject this leave?"
        message="Write a reason. Your Talent will see it."
        onCancel={() => setRejectTarget(null)}
        onSubmit={notes => decideFromCard(rejectTarget, "reject", notes)}
      />
      <ConfirmModal {...dialogProps} />
      <Snackbar {...snackbar} />
    </Screen>
  );
}

export default ApprovalScreen;
