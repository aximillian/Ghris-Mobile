import React, {useMemo} from "react";
import {View, Text, StyleSheet, Pressable} from "react-native";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";
import {SCORE_LABELS} from "./assessmentRubric";

const SCORE_VALUES = [1, 2, 3, 4, 5];

// Kartu satu kriteria skor.
function ScoreItemCard(props) {
  const {item, value, onSelect, disabled} = props;
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <View style={styles.scoreItem}>
      <Text style={styles.scoreTitle}>{item.title}</Text>
      <Text style={styles.scoreDesc}>{item.desc}</Text>
      <View style={styles.scoreRow}>
        {SCORE_VALUES.map(score => {
          const isSelected = value === score;
          return (
            <Pressable
              key={score}
              style={[
                styles.scoreButton,
                isSelected && styles.scoreButtonSelected,
              ]}
              onPress={() => onSelect(score)}
              disabled={disabled}
              accessibilityRole="button"
              accessibilityState={{selected: isSelected}}
              accessibilityLabel={`${score}, ${SCORE_LABELS[score - 1]}`}>
              <Text
                style={[
                  styles.scoreNumber,
                  isSelected && styles.scoreTextSelected,
                ]}>
                {score}
              </Text>
              <Text
                style={[
                  styles.scoreLabel,
                  isSelected && styles.scoreTextSelected,
                ]}
                numberOfLines={1}>
                {SCORE_LABELS[score - 1]}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    scoreItem: {
      ...surface.card(theme),
      padding: SPACING.md,
      marginBottom: SPACING.sm,
    },
    scoreTitle: {
      ...TYPOGRAPHY.headline,
      color: theme.text,
    },
    scoreDesc: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
      marginTop: 2,
      marginBottom: SPACING.sm,
    },
    scoreRow: {
      flexDirection: "row",
      gap: SPACING.xs,
    },
    scoreButton: {
      flex: 1,
      minHeight: 52,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: RADIUS.md,
      borderWidth: 1,
      borderColor: theme.border,
      backgroundColor: theme.white,
      paddingHorizontal: 2,
    },
    scoreButtonSelected: {
      backgroundColor: theme.primaryBlue,
      borderColor: theme.primaryBlue,
    },
    scoreNumber: {
      ...TYPOGRAPHY.headline,
      color: theme.text,
    },
    scoreLabel: {
      fontSize: TYPOGRAPHY.fontSize.caption2,
      color: theme.textSecondary,
    },
    scoreTextSelected: {
      color: theme.onPrimary,
    },
  });

export default ScoreItemCard;
