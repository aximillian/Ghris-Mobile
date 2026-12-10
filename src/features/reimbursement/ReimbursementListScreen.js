import React, {useEffect, useCallback} from "react";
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
import {getMyReimbursements, createReimbursement} from "./reimbursementApi";
import {formatRupiah, formatItemCount} from "./reimbursementFormat";
import ReimbursementCard from "./ReimbursementCard";

const PAGE_SIZE = 10;

// Ambil satu halaman reimbursement sendiri.
function readReimbursements(page) {
  return getMyReimbursements(page, PAGE_SIZE);
}

// Kirim ulang draf beserta foto notanya.
function sendDraft(draft) {
  const draftItems = [];
  for (let index = 0; index < draft.data.items.length; index++) {
    draftItems.push({
      ...draft.data.items[index],
      photo: draft.photos[index],
    });
  }
  return createReimbursement(draftItems);
}

// Halaman daftar reimbursement.
function ReimbursementListScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const snackbar = useSnackbar();
  const {dialogProps, show} = useDialog();
  const list = usePagedList("mine", readReimbursements);
  const reload = list.reload;

  // Draf pengajuan yang belum terkirim.
  const drafts = useDraft({
    type: "reimbursement",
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
      loadDraft();
    }, [reload, loadDraft]),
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

  // Selama ada draf, draf dikirim dulu sebelum pengajuan baru.
  function openNewRequest() {
    drafts.guardNew(() => navigation.navigate("NewReimbursement"));
  }

  // Satu kartu reimbursement.
  function renderItem({item}) {
    return (
      <ReimbursementCard
        item={item}
        onPress={() =>
          navigation.navigate("ReimbursementDetail", {
            reimbursementId: item.id,
          })
        }
      />
    );
  }

  // Kartu draf di atas daftar.
  let header = null;
  const draft = drafts.draft;
  if (draft) {
    let total = 0;
    const typeNames = [];
    for (const item of draft.data.items) {
      total = total + item.amount;
      typeNames.push(item.typeName);
    }
    const itemCount = formatItemCount(draft.data.items.length);
    header = (
      <View style={styles.draftBlock}>
        <DraftCard
          title={formatRupiah(total)}
          lines={[
            {icon: "receipt", text: `${itemCount} · ${typeNames.join(", ")}`},
          ]}
          savedAt={draft.savedAt}
          sending={drafts.sending}
          onResend={drafts.resend}
          onDiscard={drafts.confirmDiscard}
        />
      </View>
    );
  }

  return (
    <Screen>
      <ScreenHeader
        title="Reimbursement"
        onBack={backHandlerFor(navigation)}
        actionIcon="plus"
        actionLabel="New request"
        onAction={openNewRequest}
      />

      <PagedList
        list={list}
        renderItem={renderItem}
        header={header}
        emptyIcon="receipt"
        emptyTitle="No reimbursements yet"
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

export default ReimbursementListScreen;
