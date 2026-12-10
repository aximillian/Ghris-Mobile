import React, {useState, useEffect, useCallback} from "react";
import {View, StyleSheet} from "react-native";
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
import DraftCard from "../../presentation/components/common/DraftCard";
import {backHandlerFor} from "../../presentation/navigation/NavigationService";
import {useSnackbar} from "../../presentation/hooks/useSnackbar";
import {useDialog} from "../../presentation/hooks/useDialog";
import {useDraft} from "../../presentation/hooks/useDraft";
import {usePagedList} from "../../presentation/hooks/usePagedList";
import {SPACING} from "../../presentation/theme/spacing";
import {getMyLeaves, getLeaveUsage, createLeave} from "./leaveApi";
import {formatLeaveDays} from "./leaveFormat";
import LeaveUsageCard from "./LeaveUsageCard";
import LeaveCard from "./LeaveCard";

const PAGE_SIZE = 10;

// Ambil satu halaman cuti sendiri.
function readLeaves(page) {
  return getMyLeaves(page, PAGE_SIZE);
}

// Kirim ulang draf cuti.
function sendDraft(draft) {
  return createLeave(
    draft.data.typeId,
    draft.data.days,
    draft.data.reason,
    draft.photos[0],
  );
}

// Halaman daftar cuti.
function LeaveListScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const snackbar = useSnackbar();
  const {dialogProps, show} = useDialog();
  const list = usePagedList("mine", readLeaves);
  const reload = list.reload;
  const [usage, setUsage] = useState(null);

  // Kartu pemakaian disembunyikan saja kalau gagal dimuat.
  const loadUsage = useCallback(async () => {
    try {
      setUsage(await getLeaveUsage());
    } catch (error) {
      setUsage(null);
    }
  }, []);

  // Draf pengajuan yang belum terkirim.
  const drafts = useDraft({
    type: "leave",
    send: sendDraft,
    show: show,
    snackbar: snackbar,
    onSent: reload,
  });
  const loadDraft = drafts.loadDraft;

  // Muat ulang setiap tab dibuka.
  useFocusEffect(
    useCallback(() => {
      reload();
      loadUsage();
      loadDraft();
    }, [reload, loadUsage, loadDraft]),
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

  // Tarik untuk refresh daftar dan kartu pemakaian.
  function handleRefresh() {
    list.refresh();
    loadUsage();
  }

  // Selama ada draf, draf dikirim dulu sebelum pengajuan baru.
  function openNewRequest() {
    drafts.guardNew(() => navigation.navigate("NewLeaveRequest"));
  }

  // Satu kartu cuti.
  function renderLeave({item}) {
    return (
      <LeaveCard
        item={item}
        onPress={() =>
          navigation.navigate("LeaveDetail", {leaveRequestId: item.id})
        }
      />
    );
  }

  // Bagian atas daftar: kartu pemakaian dan kartu draf.
  const draft = drafts.draft;
  const header = (
    <View>
      <LeaveUsageCard summary={usage} />
      {draft ? (
        <View style={styles.draftBlock}>
          <DraftCard
            title={draft.data.typeName}
            lines={[
              {icon: "calendar-blank", text: formatLeaveDays(draft.data.days)},
              {icon: "text-short", text: draft.data.reason},
            ]}
            savedAt={draft.savedAt}
            sending={drafts.sending}
            onResend={drafts.resend}
            onDiscard={drafts.confirmDiscard}
          />
        </View>
      ) : null}
    </View>
  );

  return (
    <Screen>
      <ScreenHeader
        title="Leave"
        onBack={backHandlerFor(navigation)}
        actionIcon="plus"
        actionLabel="New request"
        onAction={openNewRequest}
      />

      <PagedList
        list={list}
        renderItem={renderLeave}
        header={header}
        onRefresh={handleRefresh}
        emptyIcon="calendar-blank"
        emptyTitle="No leave requests yet"
        emptyActionTitle="New request"
        onEmptyAction={openNewRequest}
      />

      <ConfirmModal {...dialogProps} />
      <Snackbar {...snackbar} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  draftBlock: {
    marginBottom: SPACING.md,
  },
});

export default LeaveListScreen;
