// Tab Reimbursement untuk Talent: daftar pengajuan penggantian biaya sendiri.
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
import {getStatusBadgeStyles} from "../../shared/utils/StatusBadgeHelper";
import {getMyReimbursements, createReimbursement} from "./reimbursementApi";
import {
  formatRupiah,
  formatItemCount,
  formatSentDate,
  reimbursementBadge,
} from "./reimbursementFormat";

const PAGE_SIZE = 10;

const ReimbursementListScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();
  const route = useRoute();
  const snackbar = useSnackbar();
  const {dialogProps, show} = useDialog();

  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState(null);

  // Muat halaman pertama. Isi lama tetap tampil kalau gagal. Hasilnya pesan gagal, atau null.
  const loadFirstPage = useCallback(async () => {
    let failMessage = null;
    try {
      const firstPage = await getMyReimbursements(1, PAGE_SIZE);
      setItems(firstPage);
      setPage(1);
      setHasMore(firstPage.length >= PAGE_SIZE);
    } catch (error) {
      failMessage = error.message;
    }
    setLoadError(failMessage);
    setLoading(false);
    setRefreshing(false);
    return failMessage;
  }, []);

  // Kirim ulang draf dengan fungsi kirim yang sama dengan form. Foto nota dipasangkan ke item sesuai urutan.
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

  // Draf pengajuan yang belum terkirim.
  const drafts = useDraft({
    type: "reimbursement",
    send: sendDraft,
    show: show,
    snackbar: snackbar,
    onSent: loadFirstPage,
  });
  const loadDraft = drafts.loadDraft;

  // Muat ulang setiap kali tab dibuka, supaya pengajuan baru dan draf langsung terlihat di atas.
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
    if (failMessage && items.length > 0) {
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
      const more = await getMyReimbursements(nextPage, PAGE_SIZE);
      setItems(items.concat(more));
      setPage(nextPage);
      setHasMore(more.length >= PAGE_SIZE);
    } catch (error) {
      snackbar.showError(error.message);
    } finally {
      setLoadingMore(false);
    }
  }

  // Selama ada draf, draf dikirim dulu sebelum pengajuan baru.
  function openNewRequest() {
    drafts.guardNew(() => navigation.navigate("NewReimbursement"));
  }

  function renderDraft() {
    const draft = drafts.draft;
    if (!draft) {
      return null;
    }
    let total = 0;
    const typeNames = [];
    for (const item of draft.data.items) {
      total = total + item.amount;
      typeNames.push(item.typeName);
    }
    return (
      <View style={s.draftBlock}>
        <DraftCard
          title={formatRupiah(total)}
          lines={[
            {
              icon: "receipt",
              text: `${formatItemCount(
                draft.data.items.length,
              )} · ${typeNames.join(", ")}`,
            },
          ]}
          savedAt={draft.savedAt}
          sending={drafts.sending}
          onResend={drafts.resend}
          onDiscard={drafts.confirmDiscard}
        />
      </View>
    );
  }

  function renderItem({item}) {
    const badge = reimbursementBadge(item, s);
    const meta = `${formatItemCount(item.details.length)} · ${formatSentDate(
      item.createdAt,
    )}`;
    return (
      <TouchableOpacity
        style={s.card}
        activeOpacity={0.7}
        onPress={() =>
          navigation.navigate("ReimbursementDetail", {
            reimbursementId: item.id,
          })
        }>
        <View style={s.cardTop}>
          <Text style={s.cardTitle} numberOfLines={1}>
            {formatRupiah(item.totalAmount)}
          </Text>
          <View style={[s.statusBadge, badge.style]}>
            <Text style={badge.textStyle}>{badge.text}</Text>
          </View>
        </View>
        <MetaLine icon="receipt" text={meta} />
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
        <Icon name="receipt" size={48} color={theme.textMuted} />
        <Text style={s.emptyText}>No reimbursements yet</Text>
        <Button title="New request" variant="tonal" onPress={openNewRequest} />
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
        <Text style={s.headerTitle}>Reimbursement</Text>
        <TouchableOpacity
          style={s.iconButton}
          onPress={openNewRequest}
          accessibilityLabel="New request">
          <Icon name="plus" size={26} color={theme.primaryBlue} />
        </TouchableOpacity>
      </View>

      {loading ? (
        <SkeletonCards count={4} lines={1} />
      ) : (
        <FlatList
          data={items}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          contentContainerStyle={s.listContent}
          ListHeaderComponent={renderDraft()}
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
    draftBlock: {
      marginBottom: SPACING.smd,
    },
    ...getStatusBadgeStyles(theme),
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
    footerLoader: {
      paddingVertical: SPACING.md,
      alignItems: "center",
    },
  });

export default ReimbursementListScreen;
