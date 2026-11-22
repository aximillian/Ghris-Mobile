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
import {getMyLeaves, getLeaveUsage, createLeave} from "./leaveApi";
import {formatLeaveDays} from "./leaveFormat";
import LeaveUsageCard from "./LeaveUsageCard";
import LeaveCard from "./LeaveCard";

const PAGE_SIZE = 10;

// Halaman daftar cuti.
function LeaveListScreen() {
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();
  const route = useRoute();
  const snackbar = useSnackbar();
  const {dialogProps, show} = useDialog();

  const [leaves, setLeaves] = useState([]);
  const [usage, setUsage] = useState(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState(null);

  // Muat daftar dan kartu pemakaian.
  const loadFirstPage = useCallback(async () => {
    let failMessage = null;
    try {
      const firstPage = await getMyLeaves(1, PAGE_SIZE);
      setLeaves(firstPage);
      setPage(1);
      setHasMore(firstPage.length >= PAGE_SIZE);
    } catch (error) {
      failMessage = error.message;
    }
    setLoadError(failMessage);

    // Kartu pemakaian disembunyikan saja kalau gagal dimuat.
    try {
      const summary = await getLeaveUsage();
      setUsage(summary);
    } catch (error) {
      setUsage(null);
    }

    setIsLoading(false);
    setIsRefreshing(false);
    return failMessage;
  }, []);

  // Draf pengajuan yang belum terkirim.
  const drafts = useDraft({
    type: "leave",
    send: draft =>
      createLeave(
        draft.data.typeId,
        draft.data.days,
        draft.data.reason,
        draft.photos[0],
      ),
    show: show,
    snackbar: snackbar,
    onSent: loadFirstPage,
  });
  const loadDraft = drafts.loadDraft;

  // Muat ulang setiap tab dibuka.
  useFocusEffect(
    useCallback(() => {
      loadFirstPage();
      loadDraft();
    }, [loadFirstPage, loadDraft]),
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

  // Tarik untuk refresh.
  async function handleRefresh() {
    setIsRefreshing(true);
    const failMessage = await loadFirstPage();
    if (failMessage && leaves.length > 0) {
      snackbar.showError(failMessage);
    }
  }

  // Tombol Try again setelah gagal memuat.
  function handleRetry() {
    setIsLoading(true);
    loadFirstPage();
  }

  // Muat halaman berikutnya saat daftar digulir sampai bawah.
  async function handleLoadMore() {
    if (isLoading || isLoadingMore || !hasMore) {
      return;
    }
    setIsLoadingMore(true);
    try {
      const nextPage = page + 1;
      const moreLeaves = await getMyLeaves(nextPage, PAGE_SIZE);
      setLeaves(leaves.concat(moreLeaves));
      setPage(nextPage);
      setHasMore(moreLeaves.length >= PAGE_SIZE);
    } catch (error) {
      snackbar.showError(error.message);
    } finally {
      setIsLoadingMore(false);
    }
  }

  // Selama ada draf, draf dikirim dulu sebelum pengajuan baru.
  function openNewRequest() {
    drafts.guardNew(() => navigation.navigate("NewLeaveRequest"));
  }

  // Bagian atas daftar: kartu pemakaian dan kartu draf.
  function renderHeader() {
    const draft = drafts.draft;
    return (
      <View>
        <LeaveUsageCard summary={usage} />
        {draft ? (
          <View style={styles.draftBlock}>
            <DraftCard
              title={draft.data.typeName}
              lines={[
                {
                  icon: "calendar-blank",
                  text: formatLeaveDays(draft.data.days),
                },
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

  // Isi saat daftar kosong atau gagal.
  function renderEmpty() {
    if (loadError) {
      return (
        <View style={styles.emptyContainer}>
          <Icon name="cloud-alert" size={48} color={theme.textMuted} />
          <Text style={styles.emptyText}>{loadError}</Text>
          <Button title="Try again" variant="tonal" onPress={handleRetry} />
        </View>
      );
    }
    return (
      <View style={styles.emptyContainer}>
        <Icon name="calendar-blank" size={48} color={theme.textMuted} />
        <Text style={styles.emptyText}>No leave requests yet</Text>
        <Button title="New request" variant="tonal" onPress={openNewRequest} />
      </View>
    );
  }

  // Putaran kecil saat halaman berikutnya dimuat.
  function renderFooter() {
    if (!isLoadingMore) {
      return null;
    }
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color={theme.primaryBlue} />
      </View>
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
        <Text style={styles.headerTitle}>Leave</Text>
        <TouchableOpacity
          style={styles.iconButton}
          onPress={openNewRequest}
          accessibilityLabel="New request">
          <Icon name="plus" size={26} color={theme.primaryBlue} />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <SkeletonCards count={4} lines={1} />
      ) : (
        <FlatList
          data={leaves}
          renderItem={renderLeave}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={renderHeader()}
          ListEmptyComponent={renderEmpty}
          ListFooterComponent={renderFooter}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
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
    draftBlock: {
      marginBottom: SPACING.md,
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
    footerLoader: {
      paddingVertical: SPACING.md,
      alignItems: "center",
    },
  });

export default LeaveListScreen;
