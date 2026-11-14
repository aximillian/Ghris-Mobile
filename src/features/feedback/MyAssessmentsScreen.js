// Riwayat penilaian yang pernah dikirim Lead. Hanya baca: tidak bisa diubah atau dihapus.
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
  ScrollView,
} from "react-native";
import {useFocusEffect, useNavigation} from "@react-navigation/native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import AppModal from "../../presentation/components/common/AppModal";
import Screen from "../../presentation/components/common/Screen";
import Button from "../../presentation/components/common/Button";
import SkeletonCards from "../../presentation/components/common/SkeletonCards";
import ConfirmModal from "../../presentation/components/common/ConfirmModal";
import {useDialog} from "../../presentation/hooks/useDialog";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";
import {getMyAssessments} from "./feedbackApi";
import {
  SCORE_GROUPS,
  SCORE_ITEMS,
  SCORE_LABELS,
  recommendationLabel,
} from "./assessmentRubric";

const PAGE_SIZE = 10;

// Ubah tanggal "2025-08-07" jadi "7 Aug 2025".
function formatDate(value) {
  if (!value) {
    return "-";
  }
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// Rata-rata sembilan skor, satu angka di belakang koma. Contoh "4.2".
function averageScore(assessment) {
  let total = 0;
  for (const item of SCORE_ITEMS) {
    total = total + Number(assessment.scores[item.key] || 0);
  }
  return (total / SCORE_ITEMS.length).toFixed(1);
}

// Teks satu skor, contoh "4 · Great".
function scoreText(value) {
  if (!value) {
    return "-";
  }
  return `${value} · ${SCORE_LABELS[value - 1]}`;
}

const MyAssessmentsScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => createStyles(theme), [theme]);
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

  // Muat satu halaman. Halaman 1 mengganti daftar, halaman berikutnya ditambahkan di bawah.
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
        // Halaman pertama gagal: tampil di tempat daftar. Halaman berikutnya gagal: dialog, daftar tetap.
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

  useFocusEffect(
    useCallback(() => {
      setIsLoading(true);
      loadPage(1);
    }, [loadPage]),
  );

  function handleRefresh() {
    setIsRefreshing(true);
    loadPage(1);
  }

  // Muat halaman berikutnya saat daftar digulir sampai bawah.
  function handleLoadMore() {
    if (!isLoadingMore && !isLoading && page < totalPages) {
      setIsLoadingMore(true);
      loadPage(page + 1);
    }
  }

  function renderItem({item}) {
    return (
      <TouchableOpacity
        style={s.card}
        activeOpacity={0.7}
        onPress={() => setSelected(item)}>
        <View style={s.cardHeader}>
          <Text style={s.name} numberOfLines={1}>
            {item.employeeName}
          </Text>
          <Text style={s.average}>{averageScore(item)}</Text>
        </View>
        <Text style={s.meta} numberOfLines={1}>
          {item.projectName} · {formatDate(item.assessmentDate)}
        </Text>
        <Text style={s.meta}>{recommendationLabel(item.recommendation)}</Text>
      </TouchableOpacity>
    );
  }

  function renderEmpty() {
    if (isLoading) {
      return null;
    }
    if (loadError) {
      return (
        <View style={s.emptyContainer}>
          <Icon name="cloud-alert" size={48} color={theme.textMuted} />
          <Text style={s.emptyText}>{loadError}</Text>
          <Button
            title="Try again"
            variant="tonal"
            onPress={() => {
              setIsLoading(true);
              loadPage(1);
            }}
          />
        </View>
      );
    }
    return (
      <View style={s.emptyContainer}>
        <Icon name="clipboard-text-outline" size={48} color={theme.textMuted} />
        <Text style={s.emptyText}>You haven't assessed anyone yet</Text>
        <Text style={s.emptySubText}>Reviews you send will show up here.</Text>
      </View>
    );
  }

  function renderFooter() {
    if (!isLoadingMore) {
      return null;
    }
    return (
      <View style={s.footerLoader}>
        <ActivityIndicator size="small" color={theme.primaryBlue} />
      </View>
    );
  }

  function renderDetailGroup(group) {
    return (
      <View key={group.title} style={s.detailGroup}>
        <Text style={s.detailGroupTitle}>{group.title}</Text>
        {group.items.map(item => (
          <View key={item.key} style={s.scoreRow}>
            <Text style={s.scoreLabel}>{item.title}</Text>
            <Text style={s.scoreValue}>
              {scoreText(selected.scores[item.key])}
            </Text>
          </View>
        ))}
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
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={s.iconButton}
          accessibilityLabel="Back">
          <Icon name="arrow-left" size={24} color={theme.textMain} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>My assessments</Text>
        <View style={s.iconButton} />
      </View>

      {isLoading ? (
        <SkeletonCards count={4} lines={1} />
      ) : (
        <FlatList
          data={assessments}
          renderItem={renderItem}
          keyExtractor={item => String(item.id)}
          contentContainerStyle={s.listContent}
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

      {/* Detail penilaian, hanya baca */}
      <AppModal
        visible={selected !== null}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setSelected(null)}>
        <View style={s.modalOverlay}>
          <View style={s.modalContent}>
            <View style={s.modalHeader}>
              <Text style={s.modalTitle} numberOfLines={1}>
                {selected ? selected.employeeName : ""}
              </Text>
              <TouchableOpacity
                onPress={() => setSelected(null)}
                accessibilityLabel="Close">
                <Icon name="close" size={24} color={theme.text} />
              </TouchableOpacity>
            </View>

            {selected ? (
              <ScrollView showsVerticalScrollIndicator={false}>
                <Text style={s.meta}>
                  {selected.projectName} · {formatDate(selected.periodStart)} –{" "}
                  {formatDate(selected.periodEnd)}
                </Text>
                <Text style={s.meta}>
                  Sent {formatDate(selected.assessmentDate)} · Average{" "}
                  {averageScore(selected)}
                </Text>

                {SCORE_GROUPS.map(renderDetailGroup)}

                <View style={s.detailGroup}>
                  <Text style={s.detailGroupTitle}>Extend their contract?</Text>
                  <Text style={s.detailText}>
                    {recommendationLabel(selected.recommendation)}
                  </Text>
                </View>
                <View style={s.detailGroup}>
                  <Text style={s.detailGroupTitle}>Strengths</Text>
                  <Text style={s.detailText}>{selected.mainStrengths}</Text>
                </View>
                <View style={s.detailGroup}>
                  <Text style={s.detailGroupTitle}>What to improve</Text>
                  <Text style={s.detailText}>{selected.improvementAreas}</Text>
                </View>
              </ScrollView>
            ) : null}
          </View>
        </View>
      </AppModal>

      <ConfirmModal {...dialogProps} />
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
    modalOverlay: {
      flex: 1,
      backgroundColor: theme.overlay,
      justifyContent: "flex-end",
    },
    modalContent: {
      maxHeight: "85%",
      backgroundColor: theme.white,
      borderTopLeftRadius: RADIUS.xl,
      borderTopRightRadius: RADIUS.xl,
      padding: SPACING.md,
    },
    modalHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      gap: SPACING.sm,
      marginBottom: SPACING.sm,
    },
    modalTitle: {
      ...TYPOGRAPHY.title3,
      flex: 1,
      color: theme.text,
    },
    detailGroup: {
      marginTop: SPACING.md,
    },
    detailGroupTitle: {
      ...TYPOGRAPHY.headline,
      color: theme.text,
      marginBottom: 4,
    },
    scoreRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingVertical: 4,
      gap: SPACING.sm,
    },
    scoreLabel: {
      ...TYPOGRAPHY.footnote,
      flex: 1,
      color: theme.textSecondary,
    },
    scoreValue: {
      ...TYPOGRAPHY.footnote,
      fontWeight: "600",
      color: theme.text,
    },
    detailText: {
      ...TYPOGRAPHY.footnote,
      color: theme.text,
    },
  });

export default MyAssessmentsScreen;
