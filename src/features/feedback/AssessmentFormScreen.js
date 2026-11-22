import React, {useState, useMemo} from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from "react-native";
import {useNavigation, useRoute} from "@react-navigation/native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import Screen from "../../presentation/components/common/Screen";
import Avatar from "../../presentation/components/common/Avatar";
import Button from "../../presentation/components/common/Button";
import Input from "../../presentation/components/common/Input";
import ConfirmModal from "../../presentation/components/common/ConfirmModal";
import {useDialog} from "../../presentation/hooks/useDialog";
import {useDiscardGuard} from "../../presentation/hooks/useDiscardGuard";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";
import {createAssessment} from "./feedbackApi";
import {
  SCORE_GROUPS,
  SCORE_ITEMS,
  RECOMMENDATION_OPTIONS,
} from "./assessmentRubric";
import ScoreItemCard from "./ScoreItemCard";

// Ubah tanggal "2025-08-06" jadi "6 Aug 2025".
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

// Form penilaian.
function AssessmentFormScreen() {
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();
  const route = useRoute();
  const {dialogProps, show} = useDialog();
  const member = route.params.member;
  const projectId = route.params.projectId;
  const projectName = route.params.projectName;

  const [scores, setScores] = useState({});
  const [recommendation, setRecommendation] = useState("");
  const [mainStrengths, setMainStrengths] = useState("");
  const [improvementAreas, setImprovementAreas] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSending, setIsSending] = useState(false);

  const hasInput =
    Object.keys(scores).length > 0 ||
    recommendation !== "" ||
    mainStrengths !== "" ||
    improvementAreas !== "";

  // Tanya dulu sebelum keluar.
  const allowLeave = useDiscardGuard(
    hasInput,
    show,
    "Your review won't be saved.",
  );

  // Simpan skor satu kriteria.
  function setScore(key, value) {
    setScores(previous => ({...previous, [key]: value}));
  }

  // Cek isian lalu konfirmasi.
  function handleSendPress() {
    let allScored = true;
    for (const item of SCORE_ITEMS) {
      if (!scores[item.key]) {
        allScored = false;
      }
    }
    if (!allScored || recommendation === "") {
      show({
        type: "info",
        variant: "warning",
        title: "Almost there",
        message: "Rate all nine items and pick a recommendation first.",
      });
      return;
    }
    show({
      type: "confirm",
      title: "Send this review?",
      message: "You can't change it later.",
      confirmText: "Send",
      onConfirm: sendReview,
    });
  }

  // Kirim penilaian.
  async function sendReview() {
    setIsSending(true);
    setFieldErrors({});
    try {
      const message = await createAssessment({
        userId: member.UserId,
        projectId: projectId,
        scores: scores,
        recommendation: recommendation,
        mainStrengths: mainStrengths,
        improvementAreas: improvementAreas,
      });
      allowLeave();
      navigation.navigate("Home", {
        screen: "Feedback",
        params: {sentMessage: message},
      });
    } catch (error) {
      // Tandai kolom dari balasan 422.
      if (error.fieldErrors) {
        setFieldErrors(error.fieldErrors);
      } else {
        show({
          type: "info",
          variant: "error",
          title: "Couldn't send the review",
          message: error.message,
        });
      }
    } finally {
      setIsSending(false);
    }
  }

  // Satu kelompok kriteria, contoh Work quality.
  function renderGroup(group) {
    return (
      <View key={group.title} style={styles.section}>
        <Text style={styles.sectionTitle}>{group.title}</Text>
        {group.items.map(item => (
          <ScoreItemCard
            key={item.key}
            item={item}
            value={scores[item.key]}
            onSelect={value => setScore(item.key, value)}
            disabled={isSending}
          />
        ))}
      </View>
    );
  }

  let barStyle = "dark-content";
  if (theme.isDark) {
    barStyle = "light-content";
  }
  let keyboardBehavior = "height";
  if (Platform.OS === "ios") {
    keyboardBehavior = "padding";
  }

  return (
    <Screen style={styles.container}>
      <StatusBar barStyle={barStyle} backgroundColor={theme.white} />

      <View style={styles.header}>
        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => navigation.goBack()}
          accessibilityLabel="Back">
          <Icon name="arrow-left" size={24} color={theme.textMain} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>New review</Text>
        <View style={styles.iconButton} />
      </View>

      <KeyboardAvoidingView style={styles.flex} behavior={keyboardBehavior}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled">
          <View style={styles.memberCard}>
            <Avatar name={member.UserName} size={44} />
            <View style={styles.memberText}>
              <Text style={styles.memberName}>{member.UserName}</Text>
              <Text style={styles.memberMeta}>{projectName}</Text>
              <Text style={styles.memberMeta}>
                From {formatDate(member.NextPeriodStart)} to today
              </Text>
            </View>
          </View>

          {SCORE_GROUPS.map(renderGroup)}

          {/* Pilihan rekomendasi kontrak */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Extend their contract?</Text>
            <View style={styles.optionRow}>
              {RECOMMENDATION_OPTIONS.map(option => {
                const isSelected = recommendation === option.value;
                return (
                  <Pressable
                    key={option.value}
                    style={[
                      styles.optionButton,
                      isSelected && styles.scoreButtonSelected,
                    ]}
                    onPress={() => setRecommendation(option.value)}
                    disabled={isSending}
                    accessibilityRole="button"
                    accessibilityState={{selected: isSelected}}>
                    <Text
                      style={[
                        styles.optionText,
                        isSelected && styles.scoreTextSelected,
                      ]}>
                      {option.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.section}>
            <Input
              label="Strengths"
              placeholder="What did they do really well?"
              value={mainStrengths}
              onChangeText={setMainStrengths}
              error={fieldErrors.MainStrengths}
              style={styles.textArea}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              editable={!isSending}
            />
            <Input
              label="What to improve"
              placeholder="What could they do better next time?"
              value={improvementAreas}
              onChangeText={setImprovementAreas}
              error={fieldErrors.ImprovementAreas}
              style={styles.textArea}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              editable={!isSending}
            />
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <Button
            title="Send"
            size="large"
            fullWidth
            loading={isSending}
            onPress={handleSendPress}
          />
        </View>
      </KeyboardAvoidingView>

      <ConfirmModal {...dialogProps} />
    </Screen>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    flex: {
      flex: 1,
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
    content: {
      ...surface.content(),
      padding: SPACING.md,
    },
    memberCard: {
      ...surface.card(theme),
      flexDirection: "row",
      alignItems: "center",
      padding: SPACING.md,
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
    section: {
      marginTop: SPACING.lg,
    },
    sectionTitle: {
      ...TYPOGRAPHY.title3,
      color: theme.text,
      marginBottom: SPACING.sm,
    },
    scoreButtonSelected: {
      backgroundColor: theme.primaryBlue,
      borderColor: theme.primaryBlue,
    },
    scoreTextSelected: {
      color: theme.onPrimary,
    },
    optionRow: {
      flexDirection: "row",
      gap: SPACING.sm,
    },
    optionButton: {
      flex: 1,
      minHeight: 48,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: RADIUS.md,
      borderWidth: 1,
      borderColor: theme.border,
      backgroundColor: theme.white,
      paddingHorizontal: SPACING.xs,
    },
    optionText: {
      ...TYPOGRAPHY.subheadline,
      color: theme.text,
      textAlign: "center",
    },
    textArea: {
      minHeight: 96,
      paddingTop: SPACING.sm,
    },
    footer: {
      paddingHorizontal: SPACING.md,
      paddingTop: SPACING.sm,
      paddingBottom: SPACING.md,
      backgroundColor: theme.background,
      borderTopWidth: 1,
      borderTopColor: theme.separator,
    },
  });

export default AssessmentFormScreen;
