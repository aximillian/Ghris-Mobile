import React, {useMemo} from "react";
import {View, Text, StyleSheet} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";

// Kartu status Team Lead.
function LeadStatusCard(props) {
  const leadStatus = props.leadStatus;
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  if (!leadStatus) {
    return null;
  }
  if (leadStatus.teams.length === 0) {
    return (
      <View style={styles.infoCard}>
        <Icon name="information-outline" size={22} color={theme.primaryBlue} />
        <Text style={styles.infoText}>{leadStatus.message}</Text>
      </View>
    );
  }
  return (
    <View style={styles.card}>
      {leadStatus.teams.map((team, index) => (
        <View
          key={team.id}
          style={[
            styles.teamRow,
            index < leadStatus.teams.length - 1 && styles.divider,
          ]}>
          <Icon
            name="account-group-outline"
            size={22}
            color={theme.primaryBlue}
          />
          <Text style={styles.teamText} numberOfLines={1}>
            {team.name} · {team.talentCount} Talent
          </Text>
        </View>
      ))}
    </View>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    card: {
      ...surface.card(theme),
      padding: SPACING.md,
    },
    infoCard: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.smd,
      padding: SPACING.md,
      borderRadius: RADIUS.lg,
      backgroundColor: theme.primaryBlueLight,
    },
    infoText: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textMain,
      flex: 1,
    },
    teamRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.smd,
      minHeight: 44,
      paddingVertical: SPACING.xs,
    },
    teamText: {
      ...TYPOGRAPHY.headline,
      color: theme.textMain,
      flex: 1,
    },
    divider: {
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: theme.border,
    },
  });

export default LeadStatusCard;
