import React, {useMemo} from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import AppModal from "../../presentation/components/common/AppModal";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {
  SCORE_GROUPS,
  averageScore,
  formatAssessmentDate,
  recommendationLabel,
  scoreText,
} from "./assessmentRubric";

// Penilaian yang dipilih.
function AssessmentDetailModal(props) {
  const {assessment, onClose} = props;
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  // Satu kelompok skor.
  function renderGroup(group) {
    return (
      <View key={group.title} style={styles.detailGroup}>
        <Text style={styles.detailGroupTitle}>{group.title}</Text>
        {group.items.map(item => (
          <View key={item.key} style={styles.scoreRow}>
            <Text style={styles.scoreLabel}>{item.title}</Text>
            <Text style={styles.scoreValue}>
              {scoreText(assessment.scores[item.key])}
            </Text>
          </View>
        ))}
      </View>
    );
  }

  let title = "";
  if (assessment) {
    title = assessment.employeeName;
  }

  return (
    <AppModal
      visible={assessment !== null}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle} numberOfLines={1}>
              {title}
            </Text>
            <TouchableOpacity onPress={onClose} accessibilityLabel="Close">
              <Icon name="close" size={24} color={theme.text} />
            </TouchableOpacity>
          </View>

          {assessment ? (
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.meta}>
                {assessment.projectName} ·{" "}
                {formatAssessmentDate(assessment.periodStart)} –{" "}
                {formatAssessmentDate(assessment.periodEnd)}
              </Text>
              <Text style={styles.meta}>
                Sent {formatAssessmentDate(assessment.assessmentDate)} · Average{" "}
                {averageScore(assessment)}
              </Text>

              {SCORE_GROUPS.map(renderGroup)}

              <View style={styles.detailGroup}>
                <Text style={styles.detailGroupTitle}>
                  Extend their contract?
                </Text>
                <Text style={styles.detailText}>
                  {recommendationLabel(assessment.recommendation)}
                </Text>
              </View>
              <View style={styles.detailGroup}>
                <Text style={styles.detailGroupTitle}>Strengths</Text>
                <Text style={styles.detailText}>
                  {assessment.mainStrengths}
                </Text>
              </View>
              <View style={styles.detailGroup}>
                <Text style={styles.detailGroupTitle}>What to improve</Text>
                <Text style={styles.detailText}>
                  {assessment.improvementAreas}
                </Text>
              </View>
            </ScrollView>
          ) : null}
        </View>
      </View>
    </AppModal>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    meta: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: theme.overlay,
      justifyContent: "flex-end",
    },
    modalContent: {
      maxHeight: "85%",
      backgroundColor: theme.white,
      borderTopLeftRadius: RADIUS.dialog,
      borderTopRightRadius: RADIUS.dialog,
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
      marginBottom: SPACING.sm,
    },
    scoreRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingVertical: SPACING.sm,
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

export default AssessmentDetailModal;
