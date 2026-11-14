// Form penilaian layar penuh: sembilan skor, rekomendasi, kekuatan, dan area perbaikan untuk satu Talent.
import React, {useState, useEffect, useRef, useMemo} from "react";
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
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";
import {createAssessment} from "./feedbackApi";
import {
  SCORE_GROUPS,
  SCORE_ITEMS,
  SCORE_LABELS,
  RECOMMENDATION_OPTIONS,
} from "./assessmentRubric";

const SCORE_VALUES = [1, 2, 3, 4, 5];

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

const AssessmentFormScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => createStyles(theme), [theme]);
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
  const [sending, setSending] = useState(false);
  // Setelah terkirim, layar boleh ditutup tanpa pertanyaan "Discard changes?".
  const sentRef = useRef(false);

  const hasInput =
    Object.keys(scores).length > 0 ||
    recommendation !== "" ||
    mainStrengths !== "" ||
    improvementAreas !== "";

  // Tanya dulu sebelum keluar kalau form sudah diisi, termasuk lewat tombol back Android.
  useEffect(() => {
    const unsubscribe = navigation.addListener("beforeRemove", event => {
      if (!hasInput || sentRef.current) {
        return;
      }
      event.preventDefault();
      show({
        type: "confirm",
        variant: "warning",
        title: "Discard changes?",
        message: "Your review won't be saved.",
        confirmText: "Discard",
        cancelText: "Keep editing",
        confirmVariant: "destructive",
        onConfirm: () => navigation.dispatch(event.data.action),
      });
    });
    return unsubscribe;
  }, [navigation, hasInput, show]);

  function setScore(key, value) {
    setScores(previous => ({...previous, [key]: value}));
  }

  // Cek semua skor dan rekomendasi sudah dipilih, lalu minta konfirmasi sebelum kirim.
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

  // Kirim penilaian. Berhasil: kembali ke tab Feedback dengan pesan dari Service.
  async function sendReview() {
    setSending(true);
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
      sentRef.current = true;
      navigation.navigate("Home", {
        screen: "Feedback",
        params: {sentMessage: message},
      });
    } catch (error) {
      // Kolom yang salah ditandai dari balasan 422. Pesan lain tampil di dialog.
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
      setSending(false);
    }
  }

  function renderScoreItem(item) {
    return (
      <View key={item.key} style={s.scoreItem}>
        <Text style={s.scoreTitle}>{item.title}</Text>
        <Text style={s.scoreDesc}>{item.desc}</Text>
        <View style={s.scoreRow}>
          {SCORE_VALUES.map(value => {
            const selected = scores[item.key] === value;
            return (
              <Pressable
                key={value}
                style={[s.scoreButton, selected && s.scoreButtonSelected]}
                onPress={() => setScore(item.key, value)}
                disabled={sending}
                accessibilityRole="button"
                accessibilityState={{selected: selected}}
                accessibilityLabel={`${value}, ${SCORE_LABELS[value - 1]}`}>
                <Text style={[s.scoreNumber, selected && s.scoreTextSelected]}>
                  {value}
                </Text>
                <Text
                  style={[s.scoreLabel, selected && s.scoreTextSelected]}
                  numberOfLines={1}>
                  {SCORE_LABELS[value - 1]}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    );
  }

  function renderGroup(group) {
    return (
      <View key={group.title} style={s.section}>
        <Text style={s.sectionTitle}>{group.title}</Text>
        {group.items.map(renderScoreItem)}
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
    <Screen style={s.container}>
      <StatusBar barStyle={barStyle} backgroundColor={theme.white} />

      <View style={s.header}>
        <TouchableOpacity
          style={s.iconButton}
          onPress={() => navigation.goBack()}
          accessibilityLabel="Back">
          <Icon name="arrow-left" size={24} color={theme.textMain} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>New review</Text>
        <View style={s.iconButton} />
      </View>

      <KeyboardAvoidingView style={s.flex} behavior={keyboardBehavior}>
        <ScrollView
          contentContainerStyle={s.content}
          keyboardShouldPersistTaps="handled">
          <View style={s.memberCard}>
            <Avatar name={member.UserName} size={44} />
            <View style={s.memberText}>
              <Text style={s.memberName}>{member.UserName}</Text>
              <Text style={s.memberMeta}>{projectName}</Text>
              <Text style={s.memberMeta}>
                From {formatDate(member.NextPeriodStart)} to today
              </Text>
            </View>
          </View>

          {SCORE_GROUPS.map(renderGroup)}

          <View style={s.section}>
            <Text style={s.sectionTitle}>Extend their contract?</Text>
            <View style={s.optionRow}>
              {RECOMMENDATION_OPTIONS.map(option => {
                const selected = recommendation === option.value;
                return (
                  <Pressable
                    key={option.value}
                    style={[s.optionButton, selected && s.scoreButtonSelected]}
                    onPress={() => setRecommendation(option.value)}
                    disabled={sending}
                    accessibilityRole="button"
                    accessibilityState={{selected: selected}}>
                    <Text
                      style={[s.optionText, selected && s.scoreTextSelected]}>
                      {option.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={s.section}>
            <Input
              label="Strengths"
              placeholder="What did they do really well?"
              value={mainStrengths}
              onChangeText={setMainStrengths}
              error={fieldErrors.MainStrengths}
              style={s.textArea}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              editable={!sending}
            />
            <Input
              label="What to improve"
              placeholder="What could they do better next time?"
              value={improvementAreas}
              onChangeText={setImprovementAreas}
              error={fieldErrors.ImprovementAreas}
              style={s.textArea}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              editable={!sending}
            />
          </View>
        </ScrollView>

        <View style={s.footer}>
          <Button
            title="Send"
            size="large"
            fullWidth
            loading={sending}
            onPress={handleSendPress}
          />
        </View>
      </KeyboardAvoidingView>

      <ConfirmModal {...dialogProps} />
    </Screen>
  );
};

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
