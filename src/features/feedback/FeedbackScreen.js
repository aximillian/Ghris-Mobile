// Tab Feedback untuk Lead: anggota Team yang dipegang, dikelompokkan per Team, dengan tombol Assess.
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

const FeedbackScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();
  const route = useRoute();
  const snackbar = useSnackbar();

  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState(null);

  // Muat anggota Team. Isi lama tetap tampil kalau gagal. Hasilnya pesan gagal, atau null.
  const loadTeams = useCallback(async () => {
    let failMessage = null;
    try {
      const result = await getTeamMembers();
      setTeams(result);
    } catch (error) {
      failMessage = error.message;
    }
    setLoadError(failMessage);
    setLoading(false);
    setRefreshing(false);
    return failMessage;
  }, []);

  // Muat ulang setiap kali tab ini dibuka, supaya penilaian yang baru dikirim langsung terlihat.
  useFocusEffect(
    useCallback(() => {
      loadTeams();
    }, [loadTeams]),
  );

  // Form penilaian mengirim pesan berhasil lewat parameter. Tampilkan sekali lalu hapus.
  const sentMessage = route.params ? route.params.sentMessage : undefined;
  const showSuccess = snackbar.showSuccess;
  useEffect(() => {
    if (sentMessage) {
      showSuccess(sentMessage);
      navigation.setParams({sentMessage: undefined});
    }
  }, [sentMessage, showSuccess, navigation]);

  // Tarik untuk refresh. Kalau gagal dan daftar sudah berisi, pesannya tampil di snackbar.
  async function handleRefresh() {
    setRefreshing(true);
    const failMessage = await loadTeams();
    if (failMessage && teams.length > 0) {
      snackbar.showError(failMessage);
    }
  }

  // Buka form penilaian layar penuh untuk satu anggota.
  function openAssessment(member, projectId, projectName) {
    navigation.navigate("AssessmentForm", {
      member: member,
      projectId: projectId,
      projectName: projectName,
    });
  }

  function renderMember(member, team) {
    return (
      <View key={member.UserId} style={s.memberRow}>
        <Avatar name={member.UserName} size={40} />
        <View style={s.memberText}>
          <Text style={s.memberName} numberOfLines={1}>
            {member.UserName}
          </Text>
          <Text style={s.memberMeta} numberOfLines={1}>
            Since {formatDate(member.NextPeriodStart)}
          </Text>
          {member.AssessmentRequested ? (
            <View style={s.reviewBadge}>
              <Icon
                name="clock-alert-outline"
                size={14}
                color={theme.warning}
              />
              <Text style={s.reviewBadgeText}>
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

  function renderTeam({item}) {
    return (
      <View style={s.teamCard}>
        <Text style={s.teamName}>{item.projectName}</Text>
        {item.members.map(member => renderMember(member, item))}
      </View>
    );
  }

  function renderEmpty() {
    if (loadError) {
      return (
        <View style={s.emptyContainer}>
          <Icon name="cloud-alert" size={48} color={theme.textMuted} />
          <Text style={s.emptyText}>{loadError}</Text>
          <Button
            title="Try again"
            variant="tonal"
            onPress={() => {
              setLoading(true);
              loadTeams();
            }}
          />
        </View>
      );
    }
    return (
      <View style={s.emptyContainer}>
        <Icon name="account-group-outline" size={48} color={theme.textMuted} />
        <Text style={s.emptyText}>No one in your Team yet</Text>
      </View>
    );
  }

  let barStyle = "dark-content";
  if (theme.isDark) {
    barStyle = "light-content";
  }

  return (
    <Screen style={s.container}>
      <StatusBar barStyle={barStyle} backgroundColor={theme.white} />

      <View style={s.header}>
        <View style={s.iconButton} />
        <Text style={s.headerTitle}>Feedback</Text>
        <TouchableOpacity
          style={s.iconButton}
          onPress={() => navigation.navigate("MyAssessments")}
          accessibilityLabel="My assessments">
          <Icon name="history" size={24} color={theme.textMain} />
        </TouchableOpacity>
      </View>

      {loading ? (
        <SkeletonCards count={4} lines={1} />
      ) : (
        <FlatList
          data={teams}
          renderItem={renderTeam}
          keyExtractor={item => item.projectId}
          contentContainerStyle={s.listContent}
          ListEmptyComponent={renderEmpty}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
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
};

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
