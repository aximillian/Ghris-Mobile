import React, {useState, useEffect, useCallback, useMemo} from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  StatusBar,
} from "react-native";
import {
  useNavigation,
  useRoute,
  useFocusEffect,
} from "@react-navigation/native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import Screen from "../../presentation/components/common/Screen";
import SkeletonCards from "../../presentation/components/common/SkeletonCards";
import Avatar from "../../presentation/components/common/Avatar";
import Button from "../../presentation/components/common/Button";
import Snackbar from "../../presentation/components/common/Snackbar";
import {useSnackbar} from "../../presentation/hooks/useSnackbar";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";
import {getTeamMembers} from "./feedbackApi";

// Ubah tanggal "2025-08-30" jadi "30 Aug 2025".
function formatDate(value) {
  if (!value) {
    return "-";
  }
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// Daftar anggota per Team.
function FeedbackScreen() {
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();
  const route = useRoute();
  const snackbar = useSnackbar();

  const [teams, setTeams] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loadError, setLoadError] = useState(null);

  // Muat anggota Team.
  const loadTeams = useCallback(async () => {
    let failMessage = null;
    try {
      const result = await getTeamMembers();
      setTeams(result);
    } catch (error) {
      failMessage = error.message;
    }
    setLoadError(failMessage);
    setIsLoading(false);
    setIsRefreshing(false);
    return failMessage;
  }, []);

  // Muat ulang setiap tab dibuka.
  useFocusEffect(
    useCallback(() => {
      loadTeams();
    }, [loadTeams]),
  );

  // Tampilkan pesan berhasil sekali.
  let sentMessage;
  if (route.params) {
    sentMessage = route.params.sentMessage;
  }
  const showSuccess = snackbar.showSuccess;
  useEffect(() => {
    if (sentMessage) {
      showSuccess(sentMessage);
      navigation.setParams({sentMessage: undefined});
    }
  }, [sentMessage, showSuccess, navigation]);

  // Tarik untuk refresh.
  async function handleRefresh() {
    setIsRefreshing(true);
    const failMessage = await loadTeams();
    if (failMessage && teams.length > 0) {
      snackbar.showError(failMessage);
    }
  }

  // Muat ulang dari awal setelah gagal.
  function handleRetry() {
    setIsLoading(true);
    loadTeams();
  }

  // Buka form penilaian layar penuh untuk satu anggota.
  function openAssessment(member, projectId, projectName) {
    navigation.navigate("AssessmentForm", {
      member: member,
      projectId: projectId,
      projectName: projectName,
    });
  }

  // Satu baris anggota.
  function renderMember(member, team) {
    return (
      <View key={member.UserId} style={styles.memberRow}>
        <Avatar name={member.UserName} size={40} />
        <View style={styles.memberText}>
          <Text style={styles.memberName} numberOfLines={1}>
            {member.UserName}
          </Text>
          <Text style={styles.memberMeta} numberOfLines={1}>
            Since {formatDate(member.NextPeriodStart)}
          </Text>
          {member.AssessmentRequested ? (
            <View style={styles.reviewBadge}>
              <Icon
                name="clock-alert-outline"
                size={14}
                color={theme.warning}
              />
              <Text style={styles.reviewBadgeText}>
                Review needed · contract ends {formatDate(member.ContractEnd)}
              </Text>
            </View>
          ) : null}
        </View>
        <Button
          title="Assess"
          size="small"
          onPress={() =>
            openAssessment(member, team.projectId, team.projectName)
          }
        />
      </View>
    );
  }

  // Satu kartu Team berisi anggotanya.
  function renderTeam({item}) {
    return (
      <View style={styles.teamCard}>
        <Text style={styles.teamName}>{item.projectName}</Text>
        {item.members.map(member => renderMember(member, item))}
      </View>
    );
  }

  // Isi saat daftar kosong.
  function renderEmpty() {
    if (loadError) {
      return (
        <View style={styles.emptyContainer}>
          <Icon name="cloud-alert" size={48} color={theme.textMuted} />
          <Text style={styles.emptyText}>{loadError}</Text>
          <Button title="Try again" variant="tonal" onPress={handleRetry} />
        </View>
      );
    }
    return (
      <View style={styles.emptyContainer}>
        <Icon name="account-group-outline" size={48} color={theme.textMuted} />
        <Text style={styles.emptyText}>No one in your Team yet</Text>
      </View>
    );
  }

  let barStyle = "dark-content";
  if (theme.isDark) {
    barStyle = "light-content";
  }

  return (
    <Screen style={styles.container}>
      <StatusBar barStyle={barStyle} backgroundColor={theme.white} />

      <View style={styles.header}>
        <View style={styles.iconButton} />
        <Text style={styles.headerTitle}>Feedback</Text>
        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => navigation.navigate("MyAssessments")}
          accessibilityLabel="My assessments">
          <Icon name="history" size={24} color={theme.textMain} />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <SkeletonCards count={4} lines={1} />
      ) : (
        <FlatList
          data={teams}
          renderItem={renderTeam}
          keyExtractor={item => item.projectId}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={renderEmpty}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              colors={[theme.primaryBlue]}
              tintColor={theme.primaryBlue}
            />
          }
        />
      )}

      <Snackbar {...snackbar} />
    </Screen>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    header: {
      ...surface.header(theme),
    },
    iconButton: {
      ...surface.iconButton(),
    },
    headerTitle: {
      ...surface.headerTitle(theme),
    },
    centerContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
    },
    listContent: {
      ...surface.content(),
      padding: SPACING.md,
      flexGrow: 1,
    },
    teamCard: {
      ...surface.card(theme),
      padding: SPACING.md,
      marginBottom: SPACING.smd,
    },
    teamName: {
      ...TYPOGRAPHY.title3,
      color: theme.text,
      marginBottom: SPACING.xs,
    },
    memberRow: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: SPACING.smd,
      borderTopWidth: 1,
      borderTopColor: theme.separator,
      gap: SPACING.smd,
    },
    memberText: {
      flex: 1,
    },
    memberName: {
      ...TYPOGRAPHY.headline,
      color: theme.text,
    },
    memberMeta: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
      marginTop: 2,
    },
    reviewBadge: {
      flexDirection: "row",
      alignItems: "center",
      alignSelf: "flex-start",
      gap: 4,
      marginTop: SPACING.xs,
      paddingHorizontal: SPACING.sm,
      paddingVertical: 2,
      borderRadius: RADIUS.xs,
      backgroundColor: theme.warningLight,
    },
    reviewBadgeText: {
      ...TYPOGRAPHY.caption,
      color: theme.warning,
    },
    emptyContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingVertical: SPACING.xxl,
    },
    emptyText: {
      ...TYPOGRAPHY.headline,
      color: theme.textSecondary,
      marginTop: SPACING.md,
    },
  });

export default FeedbackScreen;
