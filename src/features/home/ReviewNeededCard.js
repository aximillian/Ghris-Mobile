import React, {useMemo} from "react";
import {View, Text, StyleSheet, TouchableOpacity} from "react-native";
import {useNavigation} from "@react-navigation/native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import Avatar from "../../presentation/components/common/Avatar";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";

// Ubah tanggal "2025-08-30" jadi "30 Aug 2025".
function formatDate(value) {
  if (!value) {
    return "-";
  }
  return new Date(`${String(value).slice(0, 10)}T00:00:00`).toLocaleDateString(
    "en-GB",
    {day: "numeric", month: "short", year: "numeric"},
  );
}

// Anggota yang perlu dinilai.
function ReviewNeededCard(props) {
  const members = props.members;
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();

  if (members.length === 0) {
    return null;
  }
  return (
    <View style={styles.card}>
      <Text style={styles.sectionTitle}>Review needed</Text>
      {members.map((member, index) => (
        <TouchableOpacity
          key={`${member.id}-${member.teamName}`}
          style={[
            styles.reviewRow,
            index < members.length - 1 && styles.reviewDivider,
          ]}
          activeOpacity={0.7}
          onPress={() => navigation.navigate("Feedback")}>
          <Avatar name={member.name} size={36} />
          <View style={styles.flex}>
            <Text style={styles.reviewName} numberOfLines={1}>
              {member.name}
            </Text>
            <Text style={styles.reviewMeta} numberOfLines={1}>
              {member.teamName} · contract ends {formatDate(member.contractEnd)}
            </Text>
          </View>
          <Icon name="chevron-right" size={22} color={theme.textSecondary} />
        </TouchableOpacity>
      ))}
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
    sectionTitle: {
      ...TYPOGRAPHY.headline,
      color: theme.textMain,
      marginBottom: SPACING.sm,
    },
    reviewRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.smd,
      minHeight: 56,
      paddingVertical: SPACING.sm,
    },
    reviewDivider: {
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: theme.border,
    },
    reviewName: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textMain,
    },
    reviewMeta: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
    },
  });

export default ReviewNeededCard;
