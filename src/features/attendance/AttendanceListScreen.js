import React, {useState, useEffect, useCallback} from "react";
import {
  useNavigation,
  useRoute,
  useFocusEffect,
} from "@react-navigation/native";
import Screen from "../../presentation/components/common/Screen";
import ScreenHeader from "../../presentation/components/common/ScreenHeader";
import PagedList from "../../presentation/components/common/PagedList";
import Snackbar from "../../presentation/components/common/Snackbar";
import ConfirmModal from "../../presentation/components/common/ConfirmModal";
import {backHandlerFor} from "../../presentation/navigation/NavigationService";
import {useSnackbar} from "../../presentation/hooks/useSnackbar";
import {useDialog} from "../../presentation/hooks/useDialog";
import {useDraft} from "../../presentation/hooks/useDraft";
import {usePagedList} from "../../presentation/hooks/usePagedList";
import {
  getAttendanceSummary,
  getMyAttendance,
  createAttendance,
} from "./attendanceApi";
import AttendanceLogCard from "./AttendanceLogCard";
import AttendanceListHeader from "./AttendanceListHeader";

const PAGE_SIZE = 10;

// Ambil satu halaman laporan kerja sendiri.
function readLogs(page) {
  return getMyAttendance(page, PAGE_SIZE);
}

// Kirim ulang draf laporan kerja.
function sendDraft(draft) {
  return createAttendance(draft.data.form, draft.photos[0]);
}

// Halaman daftar laporan kerja.
function AttendanceListScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const snackbar = useSnackbar();
  const {dialogProps, show} = useDialog();
  const list = usePagedList("mine", readLogs);
  const reload = list.reload;
  const [summary, setSummary] = useState(null);

  // Ringkasan lama tetap dipakai kalau gagal dimuat.
  const loadSummary = useCallback(async () => {
    try {
      setSummary(await getAttendanceSummary());
    } catch (error) {
      // Kartu Today memakai data terakhir.
    }
  }, []);

  // Muat ulang daftar dan ringkasan.
  const reloadAll = useCallback(() => {
    reload();
    loadSummary();
  }, [reload, loadSummary]);

  // Draf laporan yang belum terkirim.
  const drafts = useDraft({
    type: "attendance",
    send: sendDraft,
    show: show,
    snackbar: snackbar,
    onSent: reloadAll,
  });
  const loadDraft = drafts.loadDraft;

  // Muat ulang setiap tab dibuka.
  useFocusEffect(
    useCallback(() => {
      reloadAll();
      loadDraft();
    }, [reloadAll, loadDraft]),
  );

  // Tampilkan pesan berhasil sekali.
  let sentMessage;
  if (route.params) {
    sentMessage = route.params.sentMessage;
  }
  const showSuccess = snackbar.showSuccess;
  useEffect(() => {
    if (sentMessage) {
      showSuccess(sentMessage);
      navigation.setParams({sentMessage: undefined});
    }
  }, [sentMessage, showSuccess, navigation]);

  // Tarik untuk refresh daftar dan ringkasan.
  function handleRefresh() {
    list.refresh();
    loadSummary();
  }

  // Buka form, draf dikirim dulu.
  function openForm(workDateKey) {
    drafts.guardNew(() => {
      if (workDateKey) {
        navigation.navigate("NewAttendance", {workDate: workDateKey});
      } else {
        navigation.navigate("NewAttendance");
      }
    });
  }

  // Buka detail satu laporan.
  function openLog(attendanceId) {
    navigation.navigate("AttendanceDetail", {attendanceId: attendanceId});
  }

  // Satu kartu riwayat.
  function renderLog({item}) {
    return <AttendanceLogCard item={item} onPress={() => openLog(item.id)} />;
  }

  // Tombol + hanya untuk Talent yang bisa melapor.
  let canLog = true;
  if (summary && summary.teamMessage) {
    canLog = false;
  }

  return (
    <Screen>
      <ScreenHeader
        title="Attendance"
        onBack={backHandlerFor(navigation)}
        actionIcon={canLog ? "plus" : null}
        actionLabel="Log work"
        onAction={() => openForm(null)}
      />

      <PagedList
        list={list}
        renderItem={renderLog}
        header={
          <AttendanceListHeader
            summary={summary}
            drafts={drafts}
            hasLogs={list.items.length > 0}
            onLogWork={openForm}
            onOpenLog={openLog}
          />
        }
        onRefresh={handleRefresh}
        emptyIcon="clipboard-text-outline"
        emptyTitle="No work logged yet"
      />

      <ConfirmModal {...dialogProps} />
      <Snackbar {...snackbar} />
    </Screen>
  );
}

export default AttendanceListScreen;
