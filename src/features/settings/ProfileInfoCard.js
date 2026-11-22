import React, {useMemo} from "react";
import {View, Text, StyleSheet} from "react-native";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";
import {roleLabel} from "../../shared/utils/roleLabel";

// user berisi profil dari settingsApi.getMyProfile().
function ProfileInfoCard(props) {
  const user = props.user;
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const isTalent = user.roleName === "Tenaga Kerja";
  const isLead = user.roleName === "Lead";
  let skills = [];
  if (user.skills) {
    skills = user.skills;
  }
  let company = "";
  if (user.client) {
    company = user.client.name;
    if (user.client.location) {
      company = `${company} · ${user.client.location}`;
    }
  }

  // Data kerja sesuai role.
  const showJobTitle = isTalent && Boolean(user.jobTitle);
  const showCompany = isLead && company !== "";
  const showSkills = isTalent && skills.length > 0;

  // Satu baris label dan nilai.
  function renderInfo(label, value) {
    return (
      <View style={styles.infoRow}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    );
  }

  return (
    <>
      <Text style={styles.groupTitle}>Ask your HR to change these</Text>
      <View style={styles.card}>
        {renderInfo("Name", user.name)}
        {renderInfo("Email", user.email)}
        {renderInfo("Role", roleLabel(user.roleName))}
        {showJobTitle ? renderInfo("Job title", user.jobTitle) : null}
        {showCompany ? renderInfo("Company", company) : null}
        {showSkills ? (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Skills</Text>
            <View style={styles.skillsWrap}>
              {skills.map(skill => (
                <View key={skill} style={styles.skillChip}>
                  <Text style={styles.skillText}>{skill}</Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}
      </View>
    </>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    card: {
      ...surface.card(theme),
      padding: SPACING.md,
      marginBottom: SPACING.lg,
    },
    groupTitle: {
      ...TYPOGRAPHY.footnote,
      fontWeight: "600",
      color: theme.textSecondary,
      paddingHorizontal: SPACING.xs,
      marginBottom: SPACING.sm,
    },
    infoRow: {
      paddingVertical: SPACING.sm,
      borderBottomWidth: 1,
      borderBottomColor: theme.separator,
    },
    infoLabel: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
    },
    infoValue: {
      ...TYPOGRAPHY.body,
      color: theme.textMain,
      marginTop: 2,
    },
    skillsWrap: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: SPACING.xs,
      marginTop: SPACING.xs,
    },
    skillChip: {
      backgroundColor: theme.backgroundSecondary,
      paddingHorizontal: SPACING.sm,
      paddingVertical: 4,
      borderRadius: RADIUS.xs,
    },
    skillText: {
      ...TYPOGRAPHY.caption,
      color: theme.textSecondary,
    },
  });

export default ProfileInfoCard;
