import React, {useMemo} from "react";
import {View, Text, StyleSheet, Pressable} from "react-native";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";
import {SCORE_LABELS} from "./assessmentRubric";
import FieldLabel from "../../presentation/components/common/FieldLabel";

const SCORE_VALUES = [1, 2, 3, 4, 5];
// Target sentuh minimal 48dp.
const SCORE_SIZE = 48;

// Kartu satu kriteria skor.
function ScoreItemCard(props) {
  const {item, value, onSelect, disabled} = props;
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <View ref={props.fieldRef} collapsable={false} style={styles.scoreItem}>
      <FieldLabel label={item.title} required style={styles.scoreTitle} />
      <Text style={styles.scoreDesc}>{item.desc}</Text>
      <View style={styles.scoreRow}>
        {SCORE_VALUES.map(score => {
          const isSelected = value === score;
          return (
            <Pressable
              key={score}
              style={({pressed}) => [
                styles.scoreCircle,
                isSelected && styles.scoreCircleSelected,
                disabled && styles.scoreCircleDisabled,
                pressed && !disabled && {opacity: 0.7},
              ]}
              onPress={() => onSelect(score)}
              disabled={disabled}
              accessibilityRole="radio"
              accessibilityState={{
                selected: isSelected,
                disabled: disabled === true,
              }}
              accessibilityLabel={`${score}, ${SCORE_LABELS[score - 1]}`}>
              <Text
                style={[
                  styles.scoreNumber,
                  isSelected && styles.scoreTextSelected,
                  disabled && {color: theme.textSecondary},
                ]}>
                {score}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.endLabels} importantForAccessibility="no">
        <Text style={styles.endLabel}>{SCORE_LABELS[0]}</Text>
        <Text style={styles.endLabel}>{SCORE_LABELS[4]}</Text>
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
      marginBottom: SPACING.sm,
    },
    // Lima lingkaran sebaris, jarak dibagi rata.
    scoreRow: {
      flexDirection: "row",
      justifyContent: "space-between",
    },
    scoreCircle: {
      width: SCORE_SIZE,
      height: SCORE_SIZE,
      borderRadius: RADIUS.full,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
      borderColor: theme.border,
      backgroundColor: theme.surface,
    },
    scoreCircleSelected: {
      backgroundColor: theme.primaryBlue,
      borderColor: theme.primaryBlue,
    },
    scoreCircleDisabled: {
      backgroundColor: theme.fill,
    },
    scoreNumber: {
      ...TYPOGRAPHY.headline,
      color: theme.text,
    },
    scoreTextSelected: {
      color: theme.onPrimary,
    },
    // Poor di bawah skor 1, Excellent di bawah skor 5.
    endLabels: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginTop: SPACING.sm,
    },
    endLabel: {
      ...TYPOGRAPHY.caption,
      color: theme.textSecondary,
    },
  });

export default ScoreItemCard;
