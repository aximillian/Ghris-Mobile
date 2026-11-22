import React, {useMemo} from "react";
import {View, Text, StyleSheet} from "react-native";
import Avatar from "../../presentation/components/common/Avatar";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";
import {roleLabel} from "../../shared/utils/roleLabel";

// user boleh null selama profil belum terbaca.
function ProfileSummaryCard(props) {
  const user = props.user;
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  let name = "";
  let email = "";
  let photo = null;
  let role = "";
  if (user) {
    name = user.name;
    email = user.email;
    photo = user.profilePhoto;
    role = roleLabel(user.roleName);
  }

  return (
    <View style={styles.profileCard}>
      <Avatar name={name} photo={photo} size={80} />
      <Text style={styles.userName}>{name}</Text>
      <Text style={styles.userEmail}>{email}</Text>
      {role ? (
        <View style={styles.roleBadge}>
          <Text style={styles.roleText}>{role}</Text>
        </View>
      ) : null}
    </View>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    profileCard: {
      ...surface.card(theme),
      alignItems: "center",
      paddingVertical: SPACING.lg,
      paddingHorizontal: SPACING.md,
      marginBottom: SPACING.lg,
    },
    userName: {
      ...TYPOGRAPHY.title3,
      color: theme.textMain,
      marginTop: SPACING.smd,
      textAlign: "center",
    },
    userEmail: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
      marginTop: 2,
    },
    roleBadge: {
      backgroundColor: theme.primaryBlueLight,
      paddingHorizontal: SPACING.smd,
      paddingVertical: SPACING.xs,
      borderRadius: RADIUS.full,
      marginTop: SPACING.smd,
    },
    roleText: {
      ...TYPOGRAPHY.caption,
      color: theme.primaryHover,
    },
  });

export default ProfileSummaryCard;
