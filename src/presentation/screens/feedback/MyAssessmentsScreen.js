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
import AppModal from "../../components/common/AppModal";
import Screen from "../../components/common/Screen";
import {diContainer} from "../../../di/container";
import {Logger} from "../../../infrastructure/logger/Logger";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING, SHADOWS, RADIUS} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";
import {surface} from "../../theme/commonStyles";
import {
  QUALITY_ITEMS,
  RESPONSIVENESS_ITEMS,
  SOFT_SKILL_ITEMS,
  RECOMMENDATION_OPTIONS,
} from "./assessmentRubric";

const PAGE_SIZE = 10;
const ALL_ITEMS = [
  ...QUALITY_ITEMS,
  ...RESPONSIVENESS_ITEMS,
  ...SOFT_SKILL_ITEMS,
];

// Contoh: "2025-08-07" -> "7 Aug 2025".
const formatDate = value => {
  if (!value) {
    return "-";
  }
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const recommendationLabel = value => {
  const option = RECOMMENDATION_OPTIONS.find(o => o.value === value);
  return option ? option.label : value || "-";
};

// Rata-rata sembilan skor, satu angka di belakang koma.
const averageScore = assessment => {
  const scores = ALL_ITEMS.map(item => Number(assessment[item.key]) || 0);
  const total = scores.reduce((sum, score) => sum + score, 0);
  return (total / scores.length).toFixed(1);
};

// Daftar penilaian yang pernah dikirim Lead ini. Hanya baca: tidak bisa diubah atau dihapus.
export const MyAssessmentsScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => styles(theme), [theme]);
  const navigation = useNavigation();

  const [assessments, setAssessments] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [selected, setSelected] = useState(null);

  const getMyAssessmentsUseCase = useMemo(
    () => diContainer.resolve("GetMyAssessmentsUseCase"),
    [],
  );

  const loadPage = useCallback(
    async pageToLoad => {
      try {
        const result = await getMyAssessmentsUseCase.execute(
          pageToLoad,
          PAGE_SIZE,
        );
        if (pageToLoad === 1) {
          setAssessments(result.data);
        } else {
          setAssessments(prev => [...prev, ...result.data]);
        }
        setPage(pageToLoad);
        setTotalPages(result.totalPages);
      } catch (error) {
        Logger.error("MyAssessmentsScreen: Error loading assessments", error);
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
        setIsLoadingMore(false);
      }
    },
    [getMyAssessmentsUseCase],
  );

  useFocusEffect(
    useCallback(() => {
      setIsLoading(true);
      loadPage(1);
    }, [loadPage]),
  );

  const handleRefresh = () => {
    setIsRefreshing(true);
    loadPage(1);
  };

  const handleLoadMore = () => {
    if (!isLoadingMore && !isLoading && page < totalPages) {
      setIsLoadingMore(true);
      loadPage(page + 1);
    }
  };

  const renderItem = ({item}) => (
    <TouchableOpacity
      style={s.card}
      activeOpacity={0.7}
      onPress={() => setSelected(item)}>
      <View style={s.cardHeader}>
        <Text style={s.name} numberOfLines={1}>
          {item.employeeName || "-"}
        </Text>
        <Text style={s.average}>{averageScore(item)}</Text>
      </View>
      <Text style={s.meta} numberOfLines={1}>
        {item.projectName || "-"} · {formatDate(item.assessmentDate)}
      </Text>
      <Text style={s.meta}>
        Recommendation: {recommendationLabel(item.recommendation)}
      </Text>
    </TouchableOpacity>
  );

  const renderEmpty = () => {
    if (isLoading) {
      return null;
    }
    return (
      <View style={s.emptyContainer}>
        <Icon name="clipboard-text-outline" size={48} color={theme.textMuted} />
        <Text style={s.emptyText}>No assessments yet</Text>
        <Text style={s.emptySubText}>
          Assessments you submit will appear here
        </Text>
      </View>
    );
  };

  const renderFooter = () => {
    if (!isLoadingMore) {
      return null;
    }
    return (
      <View style={s.footerLoader}>
        <ActivityIndicator size="small" color={theme.primaryBlue} />
      </View>
    );
  };

  const renderDetailGroup = (title, items) => (
    <View style={s.detailGroup}>
      <Text style={s.detailGroupTitle}>{title}</Text>
      {items.map(item => (
        <View key={item.key} style={s.scoreRow}>
          <Text style={s.scoreLabel}>{item.label}</Text>
          <Text style={s.scoreValue}>{selected[item.key] ?? "-"} / 5</Text>
        </View>
      ))}
    </View>
  );

  return (
    <Screen style={s.container}>
      <StatusBar
        barStyle={theme.isDark ? "light-content" : "dark-content"}
        backgroundColor={theme.white}
      />

      <View style={s.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={s.backButton}>
          <Icon name="arrow-left" size={24} color={theme.textMain} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>My Assessments</Text>
        <View style={s.headerSpacer} />
      </View>

      {isLoading ? (
        <View style={s.centerContainer}>
          <ActivityIndicator size="large" color={theme.primaryBlue} />
        </View>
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
        visible={!!selected}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setSelected(null)}>
        <View style={s.modalOverlay}>
          <View style={s.modalContent}>
            <View style={s.modalHeader}>
              <Text style={s.modalTitle} numberOfLines={1}>
                {selected?.employeeName || "Assessment"}
              </Text>
              <TouchableOpacity onPress={() => setSelected(null)}>
                <Icon name="close" size={24} color={theme.text} />
              </TouchableOpacity>
            </View>

            {selected && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <Text style={s.meta}>
                  {selected.projectName || "-"} ·{" "}
                  {formatDate(selected.periodStart)} –{" "}
                  {formatDate(selected.periodEnd)}
                </Text>
                <Text style={s.meta}>
                  Submitted {formatDate(selected.assessmentDate)} · Average{" "}
                  {averageScore(selected)}
                </Text>

                {renderDetailGroup("Quality", QUALITY_ITEMS)}
                {renderDetailGroup("Responsiveness", RESPONSIVENESS_ITEMS)}
                {renderDetailGroup("Soft Skills", SOFT_SKILL_ITEMS)}

                <View style={s.detailGroup}>
                  <Text style={s.detailGroupTitle}>Recommendation</Text>
                  <Text style={s.detailText}>
                    {recommendationLabel(selected.recommendation)}
                  </Text>
                </View>
                <View style={s.detailGroup}>
                  <Text style={s.detailGroupTitle}>Main strengths</Text>
                  <Text style={s.detailText}>
                    {selected.mainStrengths || "-"}
                  </Text>
                </View>
                <View style={s.detailGroup}>
                  <Text style={s.detailGroupTitle}>Areas to improve</Text>
                  <Text style={s.detailText}>
                    {selected.improvementAreas || "-"}
                  </Text>
                </View>
              </ScrollView>
            )}
          </View>
        </View>
      </AppModal>
    </Screen>
  );
};

const styles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    header: {
      ...surface.header(theme),
    },
    backButton: {
      ...surface.iconButton(),
    },
    headerTitle: {
      ...surface.headerTitle(theme),
    },
    headerSpacer: {
      width: 44,
    },
    centerContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
    },
    listContent: {
      ...surface.content(),
      padding: SPACING.md,
    },
    card: {
      backgroundColor: theme.white,
      borderRadius: RADIUS.lg,
      padding: SPACING.md,
      marginBottom: SPACING.md,
      borderWidth: 1,
      borderColor: theme.separator,
      ...SHADOWS.sm,
    },
    cardHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      gap: SPACING.sm,
      marginBottom: 4,
    },
    name: {
      flex: 1,
      fontSize: TYPOGRAPHY.h3.fontSize,
      fontWeight: TYPOGRAPHY.h3.fontWeight,
      color: theme.text,
    },
    average: {
      fontSize: TYPOGRAPHY.h3.fontSize,
      fontWeight: "600",
      color: theme.primaryBlue,
    },
    meta: {
      marginTop: 2,
      fontSize: TYPOGRAPHY.fontSize.sm,
      color: theme.textSecondary,
    },
    emptyContainer: {
      alignItems: "center",
      paddingVertical: 100,
    },
    emptyText: {
      marginTop: SPACING.md,
      fontSize: TYPOGRAPHY.h3.fontSize,
      fontWeight: TYPOGRAPHY.h3.fontWeight,
      color: theme.textSecondary,
    },
    emptySubText: {
      marginTop: SPACING.xs,
      fontSize: TYPOGRAPHY.body.fontSize,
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
      borderTopLeftRadius: RADIUS.lg,
      borderTopRightRadius: RADIUS.lg,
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
      flex: 1,
      fontSize: TYPOGRAPHY.h3.fontSize,
      fontWeight: TYPOGRAPHY.h3.fontWeight,
      color: theme.text,
    },
    detailGroup: {
      marginTop: SPACING.md,
    },
    detailGroupTitle: {
      fontSize: TYPOGRAPHY.body.fontSize,
      fontWeight: "600",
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
      flex: 1,
      fontSize: TYPOGRAPHY.fontSize.sm,
      color: theme.textSecondary,
    },
    scoreValue: {
      fontSize: TYPOGRAPHY.fontSize.sm,
      fontWeight: "600",
      color: theme.text,
    },
    detailText: {
      fontSize: TYPOGRAPHY.fontSize.sm,
      color: theme.text,
      lineHeight: 20,
    },
  });

export default MyAssessmentsScreen;
