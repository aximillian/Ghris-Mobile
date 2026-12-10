import React, {useState, useCallback, useMemo} from "react";
import {View, Text, StyleSheet, TouchableOpacity} from "react-native";
import {useFocusEffect, useNavigation} from "@react-navigation/native";
import Screen from "../../presentation/components/common/Screen";
import ScreenHeader from "../../presentation/components/common/ScreenHeader";
import PagedList from "../../presentation/components/common/PagedList";
import {usePagedList} from "../../presentation/hooks/usePagedList";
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

// Ambil satu halaman penilaian yang pernah dikirim.
function readAssessments(page) {
  return getMyAssessments(page, PAGE_SIZE);
}

// Daftar penilaian yang pernah dikirim Lead.
function MyAssessmentsScreen() {
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();
  const list = usePagedList("mine", readAssessments);
  const reload = list.reload;
  const [selected, setSelected] = useState(null);

  // Muat ulang setiap layar dibuka.
  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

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

  return (
    <Screen>
      <ScreenHeader title="My assessments" onBack={() => navigation.goBack()} />

      <PagedList
        list={list}
        renderItem={renderItem}
        emptyIcon="clipboard-text-outline"
        emptyTitle="You haven't assessed anyone yet"
        emptyMessage="Reviews you send will show up here."
      />

      <AssessmentDetailModal
        assessment={selected}
        onClose={() => setSelected(null)}
      />
    </Screen>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    card: {
      ...surface.cardPressable(theme),
      padding: SPACING.md,
      marginBottom: SPACING.md,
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
      color: theme.textSecondary,
    },
  });

export default MyAssessmentsScreen;
