import React, {useState, useCallback, useMemo} from "react";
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
import {useFocusEffect, useNavigation} from "@react-navigation/native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import Screen from "../../presentation/components/common/Screen";
import Button from "../../presentation/components/common/Button";
import SkeletonCards from "../../presentation/components/common/SkeletonCards";
import ConfirmModal from "../../presentation/components/common/ConfirmModal";
import {useDialog} from "../../presentation/hooks/useDialog";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";
import {getMyAssessments} from "./feedbackApi";
import {
  averageScore,
  formatAssessmentDate,
  recommendationLabel,
} from "./assessmentRubric";
import AssessmentDetailModal from "./AssessmentDetailModal";

const PAGE_SIZE = 10;

// Daftar penilaian per halaman.
function MyAssessmentsScreen() {
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();
  const {dialogProps, show} = useDialog();

  const [assessments, setAssessments] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [selected, setSelected] = useState(null);
  const [loadError, setLoadError] = useState(null);

  // Muat satu halaman.
  const loadPage = useCallback(
    async pageToLoad => {
      try {
        const result = await getMyAssessments(pageToLoad, PAGE_SIZE);
        if (pageToLoad === 1) {
          setAssessments(result.assessments);
        } else {
          setAssessments(previous => previous.concat(result.assessments));
        }
        setPage(pageToLoad);
        setTotalPages(result.totalPages);
        setLoadError(null);
      } catch (error) {
        // Tangani gagal muat halaman.
        if (pageToLoad === 1) {
          setLoadError(error.message);
        } else {
          show({
            type: "info",
            variant: "error",
            title: "Couldn't load more reviews",
            message: error.message,
          });
        }
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
        setIsLoadingMore(false);
      }
    },
    [show],
  );

  // Muat ulang dari halaman 1 setiap layar dibuka.
  useFocusEffect(
    useCallback(() => {
      setIsLoading(true);
      loadPage(1);
    }, [loadPage]),
  );

  // Tarik untuk refresh.
  function handleRefresh() {
    setIsRefreshing(true);
    loadPage(1);
  }

  // Muat ulang dari awal setelah gagal.
  function handleRetry() {
    setIsLoading(true);
    loadPage(1);
  }

  // Muat halaman berikutnya saat daftar digulir sampai bawah.
  function handleLoadMore() {
    if (!isLoadingMore && !isLoading && page < totalPages) {
      setIsLoadingMore(true);
      loadPage(page + 1);
    }
  }

  // Tutup lembar detail.
  function closeDetail() {
    setSelected(null);
  }

  // Satu kartu penilaian.
  function renderItem({item}) {
    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.7}
        onPress={() => setSelected(item)}>
        <View style={styles.cardHeader}>
          <Text style={styles.name} numberOfLines={1}>
            {item.employeeName}
          </Text>
          <Text style={styles.average}>{averageScore(item)}</Text>
        </View>
        <Text style={styles.meta} numberOfLines={1}>
          {item.projectName} · {formatAssessmentDate(item.assessmentDate)}
        </Text>
        <Text style={styles.meta}>
          {recommendationLabel(item.recommendation)}
        </Text>
      </TouchableOpacity>
    );
  }

  // Isi saat daftar kosong.
  function renderEmpty() {
    if (isLoading) {
      return null;
    }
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
        <Icon name="clipboard-text-outline" size={48} color={theme.textMuted} />
        <Text style={styles.emptyText}>You haven't assessed anyone yet</Text>
        <Text style={styles.emptySubText}>
          Reviews you send will show up here.
        </Text>
      </View>
    );
  }

  // Putaran saat halaman berikut dimuat.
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
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.iconButton}
          accessibilityLabel="Back">
          <Icon name="arrow-left" size={24} color={theme.textMain} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My assessments</Text>
        <View style={styles.iconButton} />
      </View>

      {isLoading ? (
        <SkeletonCards count={4} lines={1} />
      ) : (
        <FlatList
          data={assessments}
          renderItem={renderItem}
          keyExtractor={item => String(item.id)}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              colors={[theme.primaryBlue]}
              tintColor={theme.primaryBlue}
            />
          }
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          ListEmptyComponent={renderEmpty}
          ListFooterComponent={renderFooter}
        />
      )}

      <AssessmentDetailModal assessment={selected} onClose={closeDetail} />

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
      ...surface.cardPressable(theme),
      padding: SPACING.md,
      marginBottom: SPACING.smd,
    },
    cardHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      gap: SPACING.sm,
    },
    name: {
      ...TYPOGRAPHY.headline,
      flex: 1,
      color: theme.text,
    },
    average: {
      ...TYPOGRAPHY.headline,
      color: theme.primaryBlue,
    },
    meta: {
      ...TYPOGRAPHY.footnote,
      marginTop: 2,
      color: theme.textSecondary,
    },
    emptyContainer: {
      alignItems: "center",
      paddingVertical: SPACING.xxl,
    },
    emptyText: {
      ...TYPOGRAPHY.headline,
      marginTop: SPACING.md,
      color: theme.textSecondary,
    },
    emptySubText: {
      ...TYPOGRAPHY.footnote,
      marginTop: SPACING.xs,
      color: theme.textMuted,
    },
    footerLoader: {
      paddingVertical: SPACING.md,
      alignItems: "center",
    },
  });

export default MyAssessmentsScreen;
