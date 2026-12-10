import React, {useMemo} from "react";
import {View, Text, StyleSheet} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";

// Kartu penempatan Talent.
function PlacementCard(props) {
  const summary = props.summary;
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  if (!summary) {
    return null;
  }
  if (summary.available) {
    return (
      <View style={styles.availableCard}>
        <Icon name="information-outline" size={22} color={theme.primaryBlue} />
        <Text style={styles.availableText}>{summary.placementMessage}</Text>
      </View>
    );
  }

  let leadText = "Your team";
  if (summary.leadName) {
    leadText = `Lead: ${summary.leadName}`;
  }
  return (
    <View style={[styles.card, styles.placementRow]}>
      <Icon name="account-group-outline" size={22} color={theme.primaryBlue} />
      <View style={styles.flex}>
        <Text style={styles.teamName} numberOfLines={1}>
          {summary.teamName}
        </Text>
        <Text style={styles.leadText} numberOfLines={1}>
          {leadText}
        </Text>
      </View>
    </View>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    flex: {
      flex: 1,
    },
    card: {
      ...surface.card(theme),
      padding: SPACING.md,
    },
    placementRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.md,
    },
    availableCard: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.md,
      padding: SPACING.md,
      borderRadius: RADIUS.card,
      backgroundColor: theme.primaryBlueLight,
    },
    availableText: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textMain,
      flex: 1,
    },
    teamName: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textMain,
    },
    leadText: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
    },
  });

export default PlacementCard;
